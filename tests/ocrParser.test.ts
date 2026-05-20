import { describe, expect, it } from "vitest";
import { defaultCalibration } from "../src/core/defaultCalibration";
import { parseOcrSnapshot } from "../src/core/ocrParser";
import { sampleChampions } from "../src/core/sampleData";
import type { OcrSnapshot } from "../src/shared/types";

describe("OCR parser", () => {
  it("turns calibrated OCR regions into a draft snapshot", () => {
    const ocr: OcrSnapshot = {
      source: "fixture",
      capturedAt: "2026-05-20T05:20:00.000Z",
      regions: [
        { regionId: "assigned-role", text: "bottom", confidence: 0.9 },
        { regionId: "ally-1", text: "Jarvan IV", confidence: 0.9 },
        { regionId: "enemy-1", text: "Leona", confidence: 0.9 },
        { regionId: "enemy-2", text: "Diana", confidence: 0.9 }
      ]
    };

    const snapshot = parseOcrSnapshot(ocr, defaultCalibration(), sampleChampions);

    expect(snapshot.assignedRole).toBe("BOTTOM");
    expect(snapshot.allies[0].championName).toBe("Jarvan IV");
    expect(snapshot.enemies[0].championName).toBe("Leona");
    expect(snapshot.pickState).toBe("partial");
  });
});
