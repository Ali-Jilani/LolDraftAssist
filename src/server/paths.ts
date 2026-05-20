import path from "node:path";

export const rootDir = process.cwd();
export const dataDir = path.join(rootDir, "data");
export const userDataPath = path.join(dataDir, "user-data.json");
export const backupDir = path.join(dataDir, "backups");
export const cacheDir = path.join(rootDir, ".local-cache");
export const dataDragonCachePath = path.join(cacheDir, "ddragon-meta.json");
export const fixtureOcrPath = path.join(rootDir, "fixtures", "ocr", "champ-select-partial.json");
