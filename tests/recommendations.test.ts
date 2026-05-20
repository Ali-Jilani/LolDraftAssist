import { describe, expect, it } from "vitest";
import { emptyDraftSnapshot } from "../src/core/ocrParser";
import { recommendChampions } from "../src/core/recommendations";
import { sampleChampions, starterAppData } from "../src/core/sampleData";

describe("recommendations", () => {
  it("filters to assigned role and excludes already picked champions", () => {
    const snapshot = emptyDraftSnapshot("fixture");
    snapshot.assignedRole = "BOTTOM";
    snapshot.allies[0] = {
      side: "ally",
      index: 0,
      championId: 222,
      championName: "Jinx",
      locked: true,
      confidence: 1
    };
    snapshot.enemies[0] = {
      side: "enemy",
      index: 0,
      championId: 89,
      championName: "Leona",
      locked: true,
      confidence: 1
    };
    snapshot.enemies[1] = {
      side: "enemy",
      index: 1,
      championId: 131,
      championName: "Diana",
      locked: true,
      confidence: 1
    };

    const recommendations = recommendChampions({
      snapshot,
      championPool: starterAppData.championPool,
      buildTemplates: starterAppData.buildTemplates,
      champions: sampleChampions
    });

    expect(recommendations.map((recommendation) => recommendation.championName)).not.toContain("Jinx");
    expect(recommendations.every((recommendation) => recommendation.role === "BOTTOM")).toBe(true);
    expect(recommendations[0].suggestedBuildPath).toBeDefined();
  });
});
