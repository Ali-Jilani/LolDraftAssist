import fs from "node:fs/promises";
import { ocrSnapshotSchema, type OcrSnapshot } from "../shared/types";
import { fixtureOcrPath } from "./paths";

export async function readFixtureOcr(): Promise<OcrSnapshot> {
  const raw = await fs.readFile(fixtureOcrPath, "utf8");
  return ocrSnapshotSchema.parse(JSON.parse(raw));
}
