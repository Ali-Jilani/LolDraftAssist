import type { Calibration, DataDragonChampion, DraftSnapshot, OcrSnapshot } from "../shared/types";
import { matchChampion, normalizeRoleText } from "./championNormalize";

export function emptyDraftSnapshot(source: DraftSnapshot["source"] = "fixture"): DraftSnapshot {
  return {
    assignedRole: null,
    allies: Array.from({ length: 5 }, (_, index) => ({
      side: "ally",
      index,
      locked: false,
      confidence: 0
    })),
    enemies: Array.from({ length: 5 }, (_, index) => ({
      side: "enemy",
      index,
      locked: false,
      confidence: 0
    })),
    bans: [],
    pickState: "idle",
    ocrConfidence: 0,
    source,
    timestamp: new Date().toISOString()
  };
}

export function parseOcrSnapshot(
  ocr: OcrSnapshot,
  calibration: Calibration | undefined,
  champions: DataDragonChampion[]
): DraftSnapshot {
  const snapshot = emptyDraftSnapshot(ocr.source === "windows-helper" ? "windows-helper" : "fixture");
  snapshot.timestamp = ocr.capturedAt;

  const regionsById = new Map(calibration?.regions.map((region) => [region.id, region]) ?? []);
  let confidenceTotal = 0;
  let confidenceCount = 0;

  for (const regionResult of ocr.regions) {
    const region = regionsById.get(regionResult.regionId) ?? inferRegion(regionResult.regionId);
    if (!region) continue;

    confidenceTotal += regionResult.confidence;
    confidenceCount += 1;

    if (region.type === "ASSIGNED_ROLE") {
      snapshot.assignedRole = normalizeRoleText(regionResult.text);
      continue;
    }

    if (region.type === "ALLY_SLOT" || region.type === "ENEMY_SLOT") {
      const match = matchChampion(regionResult.text, champions);
      const side = region.type === "ALLY_SLOT" ? "allies" : "enemies";
      const slotIndex = region.slotIndex ?? 0;
      if (slotIndex >= 0 && slotIndex < 5) {
        snapshot[side][slotIndex] = {
          side: region.type === "ALLY_SLOT" ? "ally" : "enemy",
          index: slotIndex,
          championId: match ? Number(match.champion.key) : undefined,
          championName: match?.champion.name,
          rawText: regionResult.text,
          locked: Boolean(match),
          confidence: match ? Math.min(regionResult.confidence, match.confidence) : regionResult.confidence * 0.4
        };
      }
    }

    if (region.type === "BAN_SLOT" && regionResult.text.trim()) {
      snapshot.bans.push(regionResult.text.trim());
    }
  }

  snapshot.ocrConfidence = confidenceCount === 0 ? 0 : Math.round((confidenceTotal / confidenceCount) * 100) / 100;
  const knownPicks = [...snapshot.allies, ...snapshot.enemies].filter((slot) => slot.championId).length;
  snapshot.pickState = knownPicks === 0 ? "scanning" : knownPicks === 10 ? "ready" : "partial";
  return snapshot;
}

function inferRegion(id: string): NonNullable<Calibration["regions"][number]> | null {
  const normalized = id.toLowerCase();
  const slotMatch = normalized.match(/(ally|enemy)-?(\d)/);
  if (slotMatch) {
    const slotIndex = Number(slotMatch[2]) - 1;
    return {
      id,
      type: slotMatch[1] === "ally" ? "ALLY_SLOT" : "ENEMY_SLOT",
      slotIndex,
      label: id,
      x: 0,
      y: 0,
      width: 0,
      height: 0
    };
  }
  if (normalized.includes("role")) {
    return {
      id,
      type: "ASSIGNED_ROLE",
      label: id,
      x: 0,
      y: 0,
      width: 0,
      height: 0
    };
  }
  return null;
}
