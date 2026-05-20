import { describe, expect, it } from "vitest";
import { createSuggestedBuildPath } from "../src/core/buildRules";
import { emptyDraftSnapshot } from "../src/core/ocrParser";
import { sampleChampions, starterAppData } from "../src/core/sampleData";

describe("build rules", () => {
  it("adds situational recommendations from enemy comp traits", () => {
    const snapshot = emptyDraftSnapshot("fixture");
    snapshot.assignedRole = "BOTTOM";
    snapshot.enemies[0] = {
      side: "enemy",
      index: 0,
      championId: 16,
      championName: "Soraka",
      locked: true,
      confidence: 1
    };
    snapshot.enemies[1] = {
      side: "enemy",
      index: 1,
      championId: 89,
      championName: "Leona",
      locked: true,
      confidence: 1
    };
    snapshot.enemies[2] = {
      side: "enemy",
      index: 2,
      championId: 412,
      championName: "Thresh",
      locked: true,
      confidence: 1
    };

    const path = createSuggestedBuildPath(starterAppData.buildTemplates[0], snapshot, sampleChampions);

    expect(path?.situationalItems.some((item) => item.label === "Anti-heal")).toBe(true);
    expect(path?.situationalItems.some((item) => item.label === "Tenacity")).toBe(true);
  });
});
