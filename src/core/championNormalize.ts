import type { DataDragonChampion } from "../shared/types";

export type ChampionMatch = {
  champion: DataDragonChampion;
  confidence: number;
  normalizedInput: string;
  reason: "exact" | "alias" | "fuzzy";
};

const aliases: Record<string, string> = {
  aurelionsol: "Aurelion Sol",
  belveth: "Bel'Veth",
  chogath: "Cho'Gath",
  drmun: "Dr. Mundo",
  drmundo: "Dr. Mundo",
  jarvaniv: "Jarvan IV",
  kaisa: "Kai'Sa",
  khazix: "Kha'Zix",
  kogmaw: "Kog'Maw",
  ksante: "K'Sante",
  leesin: "Lee Sin",
  masteryi: "Master Yi",
  missfortune: "Miss Fortune",
  monkeyking: "Wukong",
  nunuwillump: "Nunu & Willump",
  reksai: "Rek'Sai",
  renataglasc: "Renata Glasc",
  tahmkench: "Tahm Kench",
  twistedfate: "Twisted Fate",
  velkoz: "Vel'Koz",
  xinzhao: "Xin Zhao"
};

export function normalizeChampionText(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

export function normalizeRoleText(value: string) {
  const normalized = normalizeChampionText(value);
  if (["top", "topleft", "solo"].includes(normalized)) return "TOP";
  if (["jungle", "jungler", "jg"].includes(normalized)) return "JUNGLE";
  if (["mid", "middle"].includes(normalized)) return "MIDDLE";
  if (["bot", "bottom", "adc"].includes(normalized)) return "BOTTOM";
  if (["support", "supp", "utility"].includes(normalized)) return "UTILITY";
  return null;
}

export function matchChampion(input: string, champions: DataDragonChampion[]): ChampionMatch | null {
  const normalizedInput = normalizeChampionText(input);
  if (!normalizedInput) return null;

  const indexed = champions.map((champion) => ({
    champion,
    nameKey: normalizeChampionText(champion.name),
    idKey: normalizeChampionText(champion.id)
  }));

  const exact = indexed.find((entry) => entry.nameKey === normalizedInput || entry.idKey === normalizedInput);
  if (exact) {
    return { champion: exact.champion, confidence: 1, normalizedInput, reason: "exact" };
  }

  const alias = aliases[normalizedInput];
  if (alias) {
    const aliased = indexed.find((entry) => entry.champion.name === alias);
    if (aliased) {
      return { champion: aliased.champion, confidence: 0.98, normalizedInput, reason: "alias" };
    }
  }

  const ranked = indexed
    .map((entry) => {
      const base = Math.min(
        levenshtein(normalizedInput, entry.nameKey),
        levenshtein(normalizedInput, entry.idKey)
      );
      const longest = Math.max(normalizedInput.length, entry.nameKey.length, entry.idKey.length);
      const prefixBonus =
        entry.nameKey.startsWith(normalizedInput) || normalizedInput.startsWith(entry.nameKey) ? 0.12 : 0;
      const confidence = Math.max(0, 1 - base / Math.max(longest, 1) + prefixBonus);
      return { entry, confidence };
    })
    .sort((a, b) => b.confidence - a.confidence);

  const best = ranked[0];
  if (!best || best.confidence < 0.72) return null;
  return {
    champion: best.entry.champion,
    confidence: Math.min(best.confidence, 0.94),
    normalizedInput,
    reason: "fuzzy"
  };
}

function levenshtein(a: string, b: string): number {
  const matrix = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}
