import { RefreshCw, TestTube2 } from "lucide-react";
import type { AppData, DraftSnapshot, Recommendation } from "../../shared/types";

type DraftDashboardProps = {
  appData: AppData;
  snapshot: DraftSnapshot | null;
  recommendations: Recommendation[];
  useFixture: boolean;
  onToggleFixture: (next: boolean) => void;
  onRefresh: () => void;
  onLoadStarter: () => void;
};

export function DraftDashboard({
  appData,
  snapshot,
  recommendations,
  useFixture,
  onToggleFixture,
  onRefresh,
  onLoadStarter
}: DraftDashboardProps) {
  const poolIsEmpty = appData.championPool.length === 0;

  return (
    <section className="workspace-grid">
      <div className="panel draft-panel">
        <div className="panel-heading">
          <div>
            <h2>Draft</h2>
            <span>{snapshot ? `${snapshot.pickState} | ${snapshot.source} | role ${snapshot.assignedRole ?? "unknown"}` : "no scan"}</span>
          </div>
          <div className="inline-actions">
            <label className="toggle">
              <input type="checkbox" checked={useFixture} onChange={(event) => onToggleFixture(event.target.checked)} />
              Fixture
            </label>
            <button title="Refresh draft" className="icon-button" onClick={onRefresh}>
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {snapshot ? (
          <div className="draft-columns">
            <SlotColumn title="Allies" slots={snapshot.allies} />
            <SlotColumn title="Enemies" slots={snapshot.enemies} />
          </div>
        ) : (
          <div className="empty-state">No draft snapshot yet.</div>
        )}
      </div>

      <div className="panel recommendations-panel">
        <div className="panel-heading">
          <div>
            <h2>Recommendations</h2>
            <span>{recommendations.length ? `${recommendations.length} ranked picks` : "no ranked picks"}</span>
          </div>
          {poolIsEmpty ? (
            <button className="text-button" onClick={onLoadStarter}>
              <TestTube2 size={16} />
              Starter data
            </button>
          ) : null}
        </div>

        {poolIsEmpty ? (
          <div className="empty-state">Add champions in Pool, or load starter data for a quick fixture run.</div>
        ) : null}

        <div className="recommendation-list">
          {recommendations.map((recommendation) => (
            <article className="recommendation-card" key={recommendation.championId}>
              <div className="recommendation-score">
                <strong>{recommendation.score.toFixed(1)}</strong>
                <span>{Math.round(recommendation.confidence * 100)}%</span>
              </div>
              <div className="recommendation-body">
                <h3>{recommendation.championName}</h3>
                <p>{recommendation.topReasons.join(" | ")}</p>
                {recommendation.risks.length ? <small>{recommendation.risks.join(" | ")}</small> : null}
                {recommendation.suggestedBuildPath ? (
                  <div className="build-path">
                    <BuildLine label="Starter" items={recommendation.suggestedBuildPath.starterItems} />
                    <BuildLine label="Core" items={recommendation.suggestedBuildPath.coreItems} />
                    {recommendation.suggestedBuildPath.situationalItems.map((rule) => (
                      <BuildLine key={rule.label} label={rule.label} items={rule.items} note={rule.reason} />
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function SlotColumn({ title, slots }: { title: string; slots: DraftSnapshot["allies"] }) {
  return (
    <div className="slot-column">
      <h3>{title}</h3>
      {slots.map((slot) => (
        <div className={slot.championName ? "draft-slot filled" : "draft-slot"} key={`${slot.side}-${slot.index}`}>
          <span>{slot.index + 1}</span>
          <strong>{slot.championName ?? "Unknown"}</strong>
          <small>{slot.rawText ? `${Math.round(slot.confidence * 100)}% | ${slot.rawText}` : "waiting"}</small>
        </div>
      ))}
    </div>
  );
}

function BuildLine({ label, items, note }: { label: string; items: string[]; note?: string }) {
  if (!items.length) return null;
  return (
    <div className="build-line">
      <span>{label}</span>
      <strong>{items.join(" -> ")}</strong>
      {note ? <small>{note}</small> : null}
    </div>
  );
}
