import fs from "node:fs/promises";
import { appDataSchema, type AppData } from "../shared/types";
import { emptyAppData } from "../core/sampleData";
import { backupDir, dataDir, userDataPath } from "./paths";

export async function readAppData(): Promise<AppData> {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    const raw = await fs.readFile(userDataPath, "utf8");
    return appDataSchema.parse(JSON.parse(raw));
  } catch (error) {
    if (isMissingFile(error)) {
      return emptyAppData;
    }
    throw error;
  }
}

export async function writeAppData(nextData: AppData): Promise<AppData> {
  const parsed = appDataSchema.parse(nextData);
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(backupDir, { recursive: true });

  try {
    const existing = await fs.readFile(userDataPath, "utf8");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await fs.writeFile(`${backupDir}/user-data-${stamp}.json`, existing);
  } catch (error) {
    if (!isMissingFile(error)) throw error;
  }

  await fs.writeFile(userDataPath, `${JSON.stringify(parsed, null, 2)}\n`);
  return parsed;
}

function isMissingFile(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "ENOENT");
}
