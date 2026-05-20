import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultCalibration } from "../src/core/defaultCalibration";
import { sampleMeta, starterAppData } from "../src/core/sampleData";
import { App } from "../src/web/App";

describe("App", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("/api/health")) {
          return json({ ok: true, platform: "darwin", windowsHelperAvailable: false, timestamp: "2026-05-20T05:20:00.000Z" });
        }
        if (url.endsWith("/api/meta")) {
          return json(sampleMeta);
        }
        if (url.endsWith("/api/app-data")) {
          return json({ ...starterAppData, calibration: defaultCalibration() });
        }
        if (url.startsWith("/api/draft/snapshot")) {
          return json({
            assignedRole: "BOTTOM",
            allies: Array.from({ length: 5 }, (_, index) => ({ side: "ally", index, locked: false, confidence: 0 })),
            enemies: Array.from({ length: 5 }, (_, index) => ({ side: "enemy", index, locked: false, confidence: 0 })),
            bans: [],
            pickState: "partial",
            ocrConfidence: 0.6,
            source: "fixture",
            timestamp: "2026-05-20T05:20:00.000Z"
          });
        }
        if (url.endsWith("/api/recommendations")) {
          return json([
            {
              championId: 222,
              championName: "Jinx",
              role: "BOTTOM",
              score: 70,
              confidence: 0.5,
              topReasons: ["comfort 82/100"],
              risks: [],
              suggestedBuildPath: {
                starterItems: ["Doran's Blade"],
                coreItems: ["Kraken Slayer"],
                situationalItems: [],
                finalNotes: []
              }
            }
          ]);
        }
        return json({}, 404);
      })
    );
  });

  it("renders the draft dashboard from API data", async () => {
    render(<App />);

    expect(await screen.findByText("Jinx")).toBeInTheDocument();
    expect(screen.getByText(/Data Dragon/)).toBeInTheDocument();
  });
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
