import { describe, expect, it } from "vitest";
import { matchChampion, normalizeChampionText, normalizeRoleText } from "../src/core/championNormalize";
import { sampleChampions } from "../src/core/sampleData";

describe("champion normalization", () => {
  it("normalizes punctuation-heavy champion names", () => {
    expect(normalizeChampionText(" Kai'Sa ")).toBe("kaisa");
    expect(normalizeChampionText("Jarvan IV")).toBe("jarvaniv");
  });

  it("matches aliases and fuzzy OCR text", () => {
    expect(matchChampion("Kaisa", sampleChampions)?.champion.name).toBe("Kai'Sa");
    expect(matchChampion("Jrvan IV", sampleChampions)?.champion.name).toBe("Jarvan IV");
  });

  it("normalizes role text", () => {
    expect(normalizeRoleText("ADC")).toBe("BOTTOM");
    expect(normalizeRoleText("support")).toBe("UTILITY");
  });
});
