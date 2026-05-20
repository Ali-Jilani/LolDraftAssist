import { RefreshCw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { defaultCalibration } from "../../core/defaultCalibration";
import type { AppData, CalibrationRegion } from "../../shared/types";
import { getWindows, type WindowInfo } from "../api";

type CalibrationPanelProps = {
  appData: AppData;
  onChange: (next: AppData) => void;
  onSave: () => void;
};

export function CalibrationPanel({ appData, onChange, onSave }: CalibrationPanelProps) {
  const [windows, setWindows] = useState<WindowInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const calibration = appData.calibration ?? defaultCalibration();

  async function refreshWindows() {
    setError(null);
    try {
      setWindows(await getWindows());
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Window scan failed.");
    }
  }

  useEffect(() => {
    void refreshWindows();
  }, []);

  function setCalibrationPatch(patch: Partial<typeof calibration>) {
    onChange({ ...appData, calibration: { ...calibration, ...patch } });
  }

  function updateRegion(regionId: string, patch: Partial<CalibrationRegion>) {
    setCalibrationPatch({
      regions: calibration.regions.map((region) => (region.id === regionId ? { ...region, ...patch } : region))
    });
  }

  return (
    <section className="panel stack-panel">
      <div className="panel-heading">
        <div>
          <h2>Calibration</h2>
          <span>{calibration.windowTitle ?? "fixture layout"}</span>
        </div>
        <div className="inline-actions">
          <button title="Refresh windows" className="icon-button" onClick={() => void refreshWindows()}>
            <RefreshCw size={16} />
          </button>
          <button className="text-button" onClick={onSave}>
            <Save size={16} />
            Save
          </button>
        </div>
      </div>

      {error ? <div className="status-error">{error}</div> : null}

      <div className="form-grid">
        <label>
          Window
          <select
            value={calibration.windowHandle ?? ""}
            onChange={(event) => {
              const selected = windows.find((windowInfo) => windowInfo.handle === event.target.value);
              setCalibrationPatch({
                windowHandle: selected?.handle,
                windowTitle: selected?.title,
                captureWidth: selected?.width ?? calibration.captureWidth,
                captureHeight: selected?.height ?? calibration.captureHeight
              });
            }}
          >
            <option value="">Fixture / no window</option>
            {windows.map((windowInfo) => (
              <option key={windowInfo.handle} value={windowInfo.handle}>
                {windowInfo.title} ({windowInfo.width}x{windowInfo.height})
              </option>
            ))}
          </select>
        </label>
        <label>
          Capture width
          <input
            type="number"
            min="1"
            value={calibration.captureWidth}
            onChange={(event) => setCalibrationPatch({ captureWidth: Number(event.target.value) })}
          />
        </label>
        <label>
          Capture height
          <input
            type="number"
            min="1"
            value={calibration.captureHeight}
            onChange={(event) => setCalibrationPatch({ captureHeight: Number(event.target.value) })}
          />
        </label>
      </div>

      <div className="region-table">
        <div className="region-row header">
          <span>Region</span>
          <span>X</span>
          <span>Y</span>
          <span>W</span>
          <span>H</span>
        </div>
        {calibration.regions.map((region) => (
          <div className="region-row" key={region.id}>
            <strong>{region.label}</strong>
            {(["x", "y", "width", "height"] as const).map((field) => (
              <input
                key={field}
                aria-label={`${region.label} ${field}`}
                type="number"
                min="0"
                max="1"
                step="0.001"
                value={region[field]}
                onChange={(event) => updateRegion(region.id, { [field]: Number(event.target.value) })}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
