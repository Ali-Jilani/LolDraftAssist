import { Plus, Save, Trash2 } from "lucide-react";
import { defaultSituationalRules } from "../../core/buildRules";
import type { AppData, BuildTemplate, ChampionPoolEntry, ChampionTag, DataDragonChampion, MetaPayload, Role } from "../../shared/types";
import { championTags, roles } from "../constants";

type PoolEditorProps = {
  appData: AppData;
  meta: MetaPayload;
  onChange: (next: AppData) => void;
  onSave: () => void;
};

export function PoolEditor({ appData, meta, onChange, onSave }: PoolEditorProps) {
  const availableChampions = meta.champions.filter(
    (champion) => !appData.championPool.some((entry) => entry.championId === Number(champion.key))
  );

  function addChampion(champion: DataDragonChampion | undefined) {
    if (!champion) return;
    const championId = Number(champion.key);
    const entry: ChampionPoolEntry = {
      championId,
      championName: champion.name,
      roles: ["BOTTOM"],
      enabled: true,
      comfortScore: 50,
      blindPickScore: 50,
      tags: inferTags(champion),
      preferredStyle: "",
      notes: ""
    };
    const template: BuildTemplate = {
      id: `${champion.id.toLowerCase()}-bottom-default`,
      championId,
      championName: champion.name,
      role: "BOTTOM",
      starterItems: [],
      coreItems: [],
      situationalRules: defaultSituationalRules(champion.name),
      notes: ""
    };
    onChange({
      ...appData,
      championPool: [...appData.championPool, entry].sort((a, b) => a.championName.localeCompare(b.championName)),
      buildTemplates: [...appData.buildTemplates, template]
    });
  }

  function updateEntry(championId: number, patch: Partial<ChampionPoolEntry>) {
    onChange({
      ...appData,
      championPool: appData.championPool.map((entry) => (entry.championId === championId ? { ...entry, ...patch } : entry))
    });
  }

  function removeEntry(championId: number) {
    onChange({
      ...appData,
      championPool: appData.championPool.filter((entry) => entry.championId !== championId),
      buildTemplates: appData.buildTemplates.filter((template) => template.championId !== championId)
    });
  }

  function updateTemplate(templateId: string, patch: Partial<BuildTemplate>) {
    onChange({
      ...appData,
      buildTemplates: appData.buildTemplates.map((template) => (template.id === templateId ? { ...template, ...patch } : template))
    });
  }

  return (
    <section className="panel stack-panel">
      <div className="panel-heading">
        <div>
          <h2>Champion Pool</h2>
          <span>{appData.championPool.length} champions</span>
        </div>
        <button className="text-button" onClick={onSave}>
          <Save size={16} />
          Save
        </button>
      </div>

      <div className="add-row">
        <select
          aria-label="Champion"
          defaultValue=""
          onChange={(event) => {
            addChampion(availableChampions.find((champion) => champion.key === event.target.value));
            event.target.value = "";
          }}
        >
          <option value="">Add champion</option>
          {availableChampions.map((champion) => (
            <option key={champion.key} value={champion.key}>
              {champion.name}
            </option>
          ))}
        </select>
        <Plus size={18} />
      </div>

      <div className="pool-list">
        {appData.championPool.map((entry) => {
          const templates = appData.buildTemplates.filter((template) => template.championId === entry.championId);
          return (
            <article className="pool-card" key={entry.championId}>
              <div className="pool-card-heading">
                <div>
                  <h3>{entry.championName}</h3>
                  <label className="toggle compact">
                    <input
                      type="checkbox"
                      checked={entry.enabled}
                      onChange={(event) => updateEntry(entry.championId, { enabled: event.target.checked })}
                    />
                    Enabled
                  </label>
                </div>
                <button title="Remove champion" className="icon-button danger" onClick={() => removeEntry(entry.championId)}>
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="form-grid">
                <label>
                  Comfort
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={entry.comfortScore}
                    onChange={(event) => updateEntry(entry.championId, { comfortScore: Number(event.target.value) })}
                  />
                  <span>{entry.comfortScore}</span>
                </label>
                <label>
                  Blind
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={entry.blindPickScore}
                    onChange={(event) => updateEntry(entry.championId, { blindPickScore: Number(event.target.value) })}
                  />
                  <span>{entry.blindPickScore}</span>
                </label>
                <label>
                  Style
                  <input
                    value={entry.preferredStyle}
                    onChange={(event) => updateEntry(entry.championId, { preferredStyle: event.target.value })}
                  />
                </label>
                <label>
                  Notes
                  <input value={entry.notes} onChange={(event) => updateEntry(entry.championId, { notes: event.target.value })} />
                </label>
              </div>

              <CheckGroup<Role>
                label="Roles"
                values={roles}
                selected={entry.roles}
                onChange={(nextRoles) => updateEntry(entry.championId, { roles: nextRoles.length ? nextRoles : [roles[0]] })}
              />
              <CheckGroup<ChampionTag>
                label="Tags"
                values={championTags}
                selected={entry.tags}
                onChange={(nextTags) => updateEntry(entry.championId, { tags: nextTags })}
              />

              {templates.map((template) => (
                <div className="template-editor" key={template.id}>
                  <div className="template-row">
                    <label>
                      Build role
                      <select
                        value={template.role}
                        onChange={(event) => updateTemplate(template.id, { role: event.target.value as Role })}
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Starter
                      <input
                        value={template.starterItems.join(", ")}
                        onChange={(event) => updateTemplate(template.id, { starterItems: splitItems(event.target.value) })}
                      />
                    </label>
                    <label>
                      Core
                      <input
                        value={template.coreItems.join(", ")}
                        onChange={(event) => updateTemplate(template.id, { coreItems: splitItems(event.target.value) })}
                      />
                    </label>
                  </div>
                  <label>
                    Build notes
                    <input value={template.notes} onChange={(event) => updateTemplate(template.id, { notes: event.target.value })} />
                  </label>
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function CheckGroup<T extends string>({
  label,
  values,
  selected,
  onChange
}: {
  label: string;
  values: T[];
  selected: T[];
  onChange: (next: T[]) => void;
}) {
  return (
    <fieldset className="check-group">
      <legend>{label}</legend>
      {values.map((value) => (
        <label key={value}>
          <input
            type="checkbox"
            checked={selected.includes(value)}
            onChange={(event) => {
              onChange(event.target.checked ? [...selected, value] : selected.filter((candidate) => candidate !== value));
            }}
          />
          {value.replace(/_/g, " ")}
        </label>
      ))}
    </fieldset>
  );
}

function splitItems(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function inferTags(champion: DataDragonChampion): ChampionTag[] {
  const tags = new Set<ChampionTag>();
  if (champion.info.attack >= champion.info.magic) tags.add("AD_DAMAGE");
  if (champion.info.magic >= champion.info.attack) tags.add("AP_DAMAGE");
  if (champion.tags.includes("Tank") || champion.info.defense >= 7) tags.add("TANK");
  if (champion.tags.includes("Support")) tags.add("DISENGAGE");
  if (champion.tags.includes("Assassin")) tags.add("DIVE");
  if (champion.tags.includes("Mage")) tags.add("POKE");
  if (champion.tags.includes("Marksman")) tags.add("SCALING");
  return [...tags];
}
