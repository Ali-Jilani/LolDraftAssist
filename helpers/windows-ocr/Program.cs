using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using Windows.Graphics.Imaging;
using Windows.Media.Ocr;
using Windows.Storage;

if (args.Length == 0)
{
    Console.Error.WriteLine("Usage: WindowsOcrHelper list-windows | snapshot --hwnd <handle> --regions <json> | capture --hwnd <handle> --out <path> | ocr --file <path> --regions <json>");
    return 1;
}

try
{
    switch (args[0])
    {
        case "list-windows":
            WriteJson(WindowScanner.ListWindows());
            return 0;
        case "capture":
            await CaptureCommand(args);
            return 0;
        case "ocr":
            await OcrCommand(args);
            return 0;
        case "snapshot":
            await SnapshotCommand(args);
            return 0;
        default:
            Console.Error.WriteLine($"Unknown command: {args[0]}");
            return 1;
    }
}
catch (Exception ex)
{
    Console.Error.WriteLine(ex.ToString());
    return 1;
}

static async Task CaptureCommand(string[] args)
{
    var hwnd = ParseHandle(RequireArg(args, "--hwnd"));
    var output = RequireArg(args, "--out");
    using var bitmap = WindowCapture.Capture(hwnd);
    bitmap.Save(output, ImageFormat.Png);
    await Task.CompletedTask;
}

static async Task OcrCommand(string[] args)
{
    var file = RequireArg(args, "--file");
    var regions = JsonSerializer.Deserialize<List<CaptureRegion>>(RequireArg(args, "--regions"), JsonOptions()) ?? [];
    var results = await OcrRunner.RecognizeRegions(file, regions);
    WriteJson(new OcrSnapshot("windows-helper", DateTimeOffset.UtcNow.ToString("O"), results));
}

static async Task SnapshotCommand(string[] args)
{
    var hwnd = ParseHandle(RequireArg(args, "--hwnd"));
    var regions = JsonSerializer.Deserialize<List<CaptureRegion>>(RequireArg(args, "--regions"), JsonOptions()) ?? [];
    var tempFile = Path.Combine(Path.GetTempPath(), $"lol-draft-assist-{Guid.NewGuid():N}.png");
    try
    {
        using (var bitmap = WindowCapture.Capture(hwnd))
        {
            bitmap.Save(tempFile, ImageFormat.Png);
        }
        var results = await OcrRunner.RecognizeRegions(tempFile, regions);
        WriteJson(new OcrSnapshot("windows-helper", DateTimeOffset.UtcNow.ToString("O"), results));
    }
    finally
    {
        if (File.Exists(tempFile))
        {
            File.Delete(tempFile);
        }
    }
}

static string RequireArg(string[] args, string name)
{
    var index = Array.IndexOf(args, name);
    if (index < 0 || index + 1 >= args.Length)
    {
        throw new ArgumentException($"Missing required argument {name}.");
    }
    return args[index + 1];
}

static nint ParseHandle(string value)
{
    if (value.StartsWith("0x", StringComparison.OrdinalIgnoreCase))
    {
        return (nint)Convert.ToInt64(value[2..], 16);
    }
    return (nint)Convert.ToInt64(value);
}

static void WriteJson<T>(T value)
{
    Console.WriteLine(JsonSerializer.Serialize(value, JsonOptions()));
}

static JsonSerializerOptions JsonOptions() => new(JsonSerializerDefaults.Web)
{
    WriteIndented = false
};

public sealed record WindowInfo(string Handle, string Title, int Width, int Height);
public sealed record CaptureRegion(string Id, int X, int Y, int Width, int Height);
public sealed record OcrRegionResult(string RegionId, string Text, double Confidence);
public sealed record OcrSnapshot(string Source, string CapturedAt, IReadOnlyList<OcrRegionResult> Regions);

internal static class WindowScanner
{
    public static IReadOnlyList<WindowInfo> ListWindows()
    {
        var windows = new List<WindowInfo>();
        NativeMethods.EnumWindows((hwnd, _) =>
        {
            if (!NativeMethods.IsWindowVisible(hwnd) || NativeMethods.GetWindowTextLength(hwnd) == 0)
            {
                return true;
            }

            var title = GetWindowTitle(hwnd);
            if (string.IsNullOrWhiteSpace(title))
            {
                return true;
            }

            NativeMethods.GetWindowRect(hwnd, out var rect);
            var width = Math.Max(0, rect.Right - rect.Left);
            var height = Math.Max(0, rect.Bottom - rect.Top);
            windows.Add(new WindowInfo(hwnd.ToString(), title, width, height));
            return true;
        }, nint.Zero);

        return windows
            .Where(window => window.Width > 200 && window.Height > 200)
            .OrderByDescending(window => window.Title.Contains("League", StringComparison.OrdinalIgnoreCase))
            .ThenBy(window => window.Title)
            .ToList();
    }

    private static string GetWindowTitle(nint hwnd)
    {
        var length = NativeMethods.GetWindowTextLength(hwnd);
        var builder = new StringBuilder(length + 1);
        NativeMethods.GetWindowText(hwnd, builder, builder.Capacity);
        return builder.ToString();
    }
}

internal static class WindowCapture
{
    public static Bitmap Capture(nint hwnd)
    {
        NativeMethods.GetWindowRect(hwnd, out var rect);
        var width = rect.Right - rect.Left;
        var height = rect.Bottom - rect.Top;
        if (width <= 0 || height <= 0)
        {
            throw new InvalidOperationException("Selected window has no capture area.");
        }

        var bitmap = new Bitmap(width, height, PixelFormat.Format32bppArgb);
        using var graphics = Graphics.FromImage(bitmap);
        var hdc = graphics.GetHdc();
        try
        {
            var printed = NativeMethods.PrintWindow(hwnd, hdc, 0);
            if (!printed)
            {
                graphics.ReleaseHdc(hdc);
                graphics.CopyFromScreen(rect.Left, rect.Top, 0, 0, new Size(width, height), CopyPixelOperation.SourceCopy);
                hdc = nint.Zero;
            }
        }
        finally
        {
            if (hdc != nint.Zero)
            {
                graphics.ReleaseHdc(hdc);
            }
        }

        return bitmap;
    }
}

internal static class OcrRunner
{
    public static async Task<IReadOnlyList<OcrRegionResult>> RecognizeRegions(string imagePath, IReadOnlyList<CaptureRegion> regions)
    {
        if (regions.Count == 0)
        {
            regions = [new CaptureRegion("full", 0, 0, int.MaxValue, int.MaxValue)];
        }

        using var source = new Bitmap(imagePath);
        var results = new List<OcrRegionResult>();
        foreach (var region in regions)
        {
            var bounds = Clamp(region, source.Width, source.Height);
            if (bounds.Width <= 0 || bounds.Height <= 0)
            {
                results.Add(new OcrRegionResult(region.Id, "", 0));
                continue;
            }

            var cropPath = Path.Combine(Path.GetTempPath(), $"lol-draft-assist-crop-{Guid.NewGuid():N}.png");
            try
            {
                using (var crop = source.Clone(bounds, PixelFormat.Format32bppArgb))
                {
                    crop.Save(cropPath, ImageFormat.Png);
                }
                var text = await RecognizeFile(cropPath);
                results.Add(new OcrRegionResult(region.Id, text, string.IsNullOrWhiteSpace(text) ? 0.2 : 0.86));
            }
            finally
            {
                if (File.Exists(cropPath))
                {
                    File.Delete(cropPath);
                }
            }
        }
        return results;
    }

    private static Rectangle Clamp(CaptureRegion region, int width, int height)
    {
        var x = Math.Clamp(region.X, 0, width);
        var y = Math.Clamp(region.Y, 0, height);
        var right = Math.Clamp(region.X + region.Width, 0, width);
        var bottom = Math.Clamp(region.Y + region.Height, 0, height);
        return new Rectangle(x, y, right - x, bottom - y);
    }

    private static async Task<string> RecognizeFile(string filePath)
    {
        var engine = OcrEngine.TryCreateFromUserProfileLanguages()
            ?? throw new InvalidOperationException("Windows OCR engine is unavailable for the current user profile language.");
        var file = await StorageFile.GetFileFromPathAsync(filePath).AsTask();
        using var stream = await file.OpenReadAsync().AsTask();
        var decoder = await BitmapDecoder.CreateAsync(stream).AsTask();
        using var softwareBitmap = await decoder.GetSoftwareBitmapAsync(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Premultiplied).AsTask();
        var result = await engine.RecognizeAsync(softwareBitmap).AsTask();
        return string.Join(" ", result.Lines.Select(line => line.Text)).Trim();
    }
}

internal static partial class NativeMethods
{
    public delegate bool EnumWindowsProc(nint hwnd, nint lParam);

    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, nint lParam);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(nint hWnd);

    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern int GetWindowText(nint hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern int GetWindowTextLength(nint hWnd);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool GetWindowRect(nint hWnd, out Rect lpRect);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool PrintWindow(nint hwnd, nint hdcBlt, uint nFlags);
}

[StructLayout(LayoutKind.Sequential)]
internal struct Rect
{
    public int Left;
    public int Top;
    public int Right;
    public int Bottom;
}
