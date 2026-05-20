import { spawn } from "node:child_process";
import path from "node:path";
import { ocrSnapshotSchema, type Calibration, type OcrSnapshot } from "../shared/types";
import { rootDir } from "./paths";

export type WindowInfo = {
  handle: string;
  title: string;
  width: number;
  height: number;
};

const defaultHelperPath = path.join(
  rootDir,
  "helpers",
  "windows-ocr",
  "bin",
  "Release",
  "net8.0-windows10.0.19041.0",
  "WindowsOcrHelper.exe"
);

export async function listWindows(): Promise<WindowInfo[]> {
  if (process.platform !== "win32") return [];
  const output = await runHelper(["list-windows"]);
  return JSON.parse(output) as WindowInfo[];
}

export async function captureOcrSnapshot(calibration: Calibration): Promise<OcrSnapshot> {
  if (process.platform !== "win32") {
    throw new Error("Windows OCR helper is only available on Windows.");
  }
  if (!calibration.windowHandle) {
    throw new Error("Calibration does not include a selected window handle.");
  }

  const regions = calibration.regions.map((region) => ({
    id: region.id,
    x: Math.round(region.x * calibration.captureWidth),
    y: Math.round(region.y * calibration.captureHeight),
    width: Math.round(region.width * calibration.captureWidth),
    height: Math.round(region.height * calibration.captureHeight)
  }));

  const output = await runHelper(["snapshot", "--hwnd", calibration.windowHandle, "--regions", JSON.stringify(regions)]);
  return ocrSnapshotSchema.parse(JSON.parse(output));
}

async function runHelper(args: string[]) {
  const helperPath = process.env.WINDOWS_OCR_HELPER ?? defaultHelperPath;
  return new Promise<string>((resolve, reject) => {
    const child = spawn(helperPath, args, {
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(stderr || `Windows helper exited with code ${code}`));
      }
    });
  });
}
