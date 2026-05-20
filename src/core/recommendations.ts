import type {
  BuildTemplate,
  ChampionPoolEntry,
  DataDragonChampion,
  DraftSnapshot,
  Recommendation,
  Role
} from "../shared/types";
import { inferOpponentTraits, tagCounterScore, tagSynergyScore } from "./compTraits";
import { createSuggestedBuildPath } from "./buildRules";

export type RecommendationInput = {
  snapshot: DraftSnapshot;
  championPool: ChampionPoolEntry[];
  buildTemplates: BuildTemplate[];
  champions: DataDragonChampion[];
};

export function recommendChampions(input: RecommendationInput): Recommendation[] {
  const { snapshot, championPool, buildTemplates, champions } = input;
  const role = snapshot.assignedRole;
  if (!role) return [];

  const pickedChampionIds = new Set(
    [...snapshot.allies, ...snapshot.enemies]
      .map((slot) => slot.championId)
      .filter((championId): championId is number => Boolean(championId))
  );

  const knownAllies = snapshot.allies.filter((slot) => slot.championId).length;
  const knownEnemies = snapshot.enemies.filter((slot) => slot.championId).length;
  const confidence = Math.min(1, 0.25 + knownEnemies * 0.12 + knownAllies * 0.08 + snapshot.ocrConfidence * 0.25);
  const enemyTraits = inferOpponentTraits(snapshot, champions);
  const allyPoolEntries = championPool.filter((entry) => snapshot.allies.some((slot) => slot.championId === entry.championId));

  return championPool
    .filter((entry) => isEligible(entry, role, pickedChampionIds))
    .map((entry) => {
      const synergy = tagSynergyScore(entry.tags, allyPoolEntries);
      const counters = tagCounterScore(entry.tags, enemyTraits);
      const template = buildTemplates.find((build) => build.championId === entry.championId && build.role === role);
      const baseScore = entry.comfortScore * 0.46 + entry.blindPickScore * (knownEnemies <= 2 ? 0.28 : 0.18);
      const infoScore = knownEnemies >= 3 ? counters.score : counters.score * 0.7;
      const roleScore = entry.roles.includes(role) ? 8 : 0;
      const score = roundScore(baseScore + roleScore + synergy.score + infoScore);
      const reasons = [
        `comfort ${entry.comfortScore}/100`,
        knownEnemies <= 2 ? `blind pick ${entry.blindPickScore}/100 matters early` : `enemy traits: ${enemyTraits.join(", ") || "none detected"}`,
        ...synergy.reasons,
        ...counters.reasons
      ].slice(0, 5);
      const risks = [
        ...counters.risks,
        ...(template ? [] : ["no build template saved for this role"]),
        ...(entry.notes ? [] : ["no personal notes saved yet"])
      ].slice(0, 4);

      return {
        championId: entry.championId,
        championName: entry.championName,
        role,
        score,
        confidence: roundConfidence(confidence),
        topReasons: reasons,
        risks,
        suggestedBuildPath: createSuggestedBuildPath(template, snapshot, champions)
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

function isEligible(entry: ChampionPoolEntry, role: Role, pickedChampionIds: Set<number>) {
  return entry.enabled && entry.roles.includes(role) && !pickedChampionIds.has(entry.championId);
}

function roundScore(value: number) {
  return Math.round(value * 10) / 10;
}

function roundConfidence(value: number) {
  return Math.round(Math.max(0, Math.min(1, value)) * 100) / 100;
}
