import cors from "cors";
import express from "express";
import { appDataSchema, draftSnapshotSchema } from "../shared/types";
import { parseOcrSnapshot } from "../core/ocrParser";
import { recommendChampions } from "../core/recommendations";
import { defaultCalibration } from "../core/defaultCalibration";
import { getMetaPayload } from "./dataDragon";
import { readFixtureOcr } from "./fixture";
import { readAppData, writeAppData } from "./storage";
import { captureOcrSnapshot, listWindows } from "./windowsHelper";

const app = express();
const port = Number(process.env.PORT ?? 4317);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    platform: process.platform,
    windowsHelperAvailable: process.platform === "win32",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/meta", async (_request, response, next) => {
  try {
    response.json(await getMetaPayload());
  } catch (error) {
    next(error);
  }
});

app.post("/api/meta/refresh", async (_request, response, next) => {
  try {
    response.json(await getMetaPayload({ refresh: true }));
  } catch (error) {
    next(error);
  }
});

app.get("/api/app-data", async (_request, response, next) => {
  try {
    const data = await readAppData();
    response.json(data.calibration ? data : { ...data, calibration: defaultCalibration() });
  } catch (error) {
    next(error);
  }
});

app.put("/api/app-data", async (request, response, next) => {
  try {
    const parsed = appDataSchema.parse(request.body);
    response.json(await writeAppData(parsed));
  } catch (error) {
    next(error);
  }
});

app.get("/api/windows", async (_request, response, next) => {
  try {
    response.json(await listWindows());
  } catch (error) {
    next(error);
  }
});

app.get("/api/draft/snapshot", async (request, response, next) => {
  try {
    const snapshot = await createDraftSnapshot(request.query.source === "fixture");
    response.json(snapshot);
  } catch (error) {
    next(error);
  }
});

app.post("/api/recommendations", async (request, response, next) => {
  try {
    const snapshot = draftSnapshotSchema.parse(request.body.snapshot);
    const [data, meta] = await Promise.all([readAppData(), getMetaPayload()]);
    response.json(
      recommendChampions({
        snapshot,
        championPool: data.championPool,
        buildTemplates: data.buildTemplates,
        champions: meta.champions
      })
    );
  } catch (error) {
    next(error);
  }
});

app.get("/api/recommendations", async (request, response, next) => {
  try {
    const snapshot = await createDraftSnapshot(request.query.source === "fixture");
    const [data, meta] = await Promise.all([readAppData(), getMetaPayload()]);
    response.json(
      recommendChampions({
        snapshot,
        championPool: data.championPool,
        buildTemplates: data.buildTemplates,
        champions: meta.champions
      })
    );
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "Unexpected error";
  response.status(400).json({ error: message });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`LoL Draft Assist API listening on http://127.0.0.1:${port}`);
});

async function createDraftSnapshot(forceFixture: boolean) {
  const [data, meta] = await Promise.all([readAppData(), getMetaPayload()]);
  const calibration = data.calibration ?? defaultCalibration();

  if (!forceFixture && process.platform === "win32" && calibration.windowHandle) {
    const ocr = await captureOcrSnapshot(calibration);
    return parseOcrSnapshot(ocr, calibration, meta.champions);
  }

  const fixture = await readFixtureOcr();
  return parseOcrSnapshot(fixture, calibration, meta.champions);
}
