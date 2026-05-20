import { RefreshCw } from "lucide-react";
import type { AppData, MetaPayload } from "../../shared/types";
import type { HealthPayload } from "../api";

type DataPanelProps = {
  appData: AppData;
  health: HealthPayload | null;
  meta: MetaPayload;
  onRefreshMeta: () => Promise<void>;
};

export function DataPanel({ appData, health, meta, onRefreshMeta }: DataPanelProps) {
  return (
    <section className="workspace-grid narrow">
      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Runtime</h2>
            <span>{health?.timestamp ?? "unknown"}</span>
          </div>
        </div>
        <dl className="detail-list">
          <dt>Platform</dt>
          <dd>{health?.platform ?? "unknown"}</dd>
          <dt>Windows helper</dt>
          <dd>{health?.windowsHelperAvailable ? "available" : "fixture mode"}</dd>
          <dt>Pool entries</dt>
          <dd>{appData.championPool.length}</dd>
          <dt>Build templates</dt>
          <dd>{appData.buildTemplates.length}</dd>
        </dl>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Metadata</h2>
            <span>Data Dragon {meta.version}</span>
          </div>
          <button title="Refresh metadata" className="icon-button" onClick={() => void onRefreshMeta()}>
            <RefreshCw size={16} />
          </button>
        </div>
        <dl className="detail-list">
          <dt>Champions</dt>
          <dd>{meta.champions.length}</dd>
          <dt>Items</dt>
          <dd>{meta.items.length}</dd>
        </dl>
      </div>
    </section>
  );
}
