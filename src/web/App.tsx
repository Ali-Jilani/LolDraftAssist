import { Activity, Database, Monitor, RefreshCw, Save, Swords, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AppData, DraftSnapshot, MetaPayload, Recommendation } from "../shared/types";
import { starterAppData } from "../core/sampleData";
import {
  getAppData,
  getDraftSnapshot,
  getHealth,
  getMeta,
  getRecommendations,
  refreshMeta,
  saveAppData,
  type HealthPayload
} from "./api";
import { CalibrationPanel } from "./components/CalibrationPanel";
import { DataPanel } from "./components/DataPanel";
import { DraftDashboard } from "./components/DraftDashboard";
import { PoolEditor } from "./components/PoolEditor";

type Tab = "draft" | "pool" | "calibration" | "data";

export function App() {
  const [tab, setTab] = useState<Tab>("draft");
  const [meta, setMeta] = useState<MetaPayload | null>(null);
  const [appData, setAppData] = useState<AppData | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [snapshot, setSnapshot] = useState<DraftSnapshot | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useFixture, setUseFixture] = useState(false);

  const refreshDraft = useCallback(
    async (forceFixture = useFixture) => {
      const nextSnapshot = await getDraftSnapshot(forceFixture ? "fixture" : "auto");
      setSnapshot(nextSnapshot);
      setRecommendations(await getRecommendations(nextSnapshot));
    },
    [useFixture]
  );

  const boot = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextHealth, nextMeta, nextData] = await Promise.all([getHealth(), getMeta(), getAppData()]);
      setHealth(nextHealth);
      setMeta(nextMeta);
      setAppData(nextData);
      await refreshDraft(useFixture);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unable to load app data.");
    } finally {
      setLoading(false);
    }
  }, [refreshDraft, useFixture]);

  useEffect(() => {
    void boot();
  }, [boot]);

  useEffect(() => {
    if (tab !== "draft") return;
    const timer = window.setInterval(() => {
      void refreshDraft().catch((nextError) => setError(nextError instanceof Error ? nextError.message : "Refresh failed."));
    }, 3500);
    return () => window.clearInterval(timer);
  }, [refreshDraft, tab]);

  const persist = useCallback(
    async (nextData: AppData) => {
      setSaving(true);
      setError(null);
      try {
        const saved = await saveAppData(nextData);
        setAppData(saved);
        if (snapshot) {
          setRecommendations(await getRecommendations(snapshot));
        }
      } catch (nextError) {
        setError(nextError instanceof Error ? nextError.message : "Save failed.");
      } finally {
        setSaving(false);
      }
    },
    [snapshot]
  );

  const headerMeta = useMemo(() => {
    if (!health || !meta) return "loading";
    return `${health.platform} | Data Dragon ${meta.version}`;
  }, [health, meta]);

  if (loading || !appData || !meta) {
    return (
      <main className="app-shell">
        <section className="loading-panel">Loading draft workspace...</section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>LoL Draft Assist</h1>
          <p>{headerMeta}</p>
        </div>
        <div className="topbar-actions">
          <button title="Refresh draft" className="icon-button" onClick={() => void refreshDraft()}>
            <RefreshCw size={18} />
          </button>
          <button
            title="Save data"
            className="icon-button"
            disabled={saving}
            onClick={() => void persist(appData)}
          >
            <Save size={18} />
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="Primary">
        <button className={tab === "draft" ? "active" : ""} onClick={() => setTab("draft")}>
          <Swords size={16} />
          Draft
        </button>
        <button className={tab === "pool" ? "active" : ""} onClick={() => setTab("pool")}>
          <Users size={16} />
          Pool
        </button>
        <button className={tab === "calibration" ? "active" : ""} onClick={() => setTab("calibration")}>
          <Monitor size={16} />
          Calibration
        </button>
        <button className={tab === "data" ? "active" : ""} onClick={() => setTab("data")}>
          <Database size={16} />
          Data
        </button>
      </nav>

      {error ? (
        <div className="status-error" role="alert">
          <Activity size={16} />
          {error}
        </div>
      ) : null}

      {tab === "draft" ? (
        <DraftDashboard
          appData={appData}
          snapshot={snapshot}
          recommendations={recommendations}
          useFixture={useFixture}
          onToggleFixture={setUseFixture}
          onRefresh={() => void refreshDraft()}
          onLoadStarter={() => void persist({ ...starterAppData, calibration: appData.calibration })}
        />
      ) : null}

      {tab === "pool" ? (
        <PoolEditor appData={appData} meta={meta} onChange={setAppData} onSave={() => void persist(appData)} />
      ) : null}

      {tab === "calibration" ? (
        <CalibrationPanel appData={appData} onChange={setAppData} onSave={() => void persist(appData)} />
      ) : null}

      {tab === "data" ? (
        <DataPanel
          appData={appData}
          health={health}
          meta={meta}
          onRefreshMeta={async () => {
            setMeta(await refreshMeta());
          }}
        />
      ) : null}
    </main>
  );
}
