import fs from "node:fs/promises";
import { cacheDir, dataDragonCachePath } from "./paths";
import {
  dataDragonChampionSchema,
  dataDragonItemSchema,
  metaPayloadSchema,
  type MetaPayload
} from "../shared/types";
import { sampleMeta } from "../core/sampleData";

const preferredVersion = "16.10.1";
const cacheMaxAgeMs = 1000 * 60 * 60 * 12;

export async function getMetaPayload(options: { refresh?: boolean } = {}): Promise<MetaPayload> {
  if (!options.refresh) {
    const cached = await readCache();
    if (cached) return cached;
  }

  try {
    const meta = await downloadMeta();
    await fs.mkdir(cacheDir, { recursive: true });
    await fs.writeFile(dataDragonCachePath, `${JSON.stringify({ cachedAt: Date.now(), meta }, null, 2)}\n`);
    return meta;
  } catch (error) {
    const cached = await readCache({ ignoreAge: true });
    if (cached) return cached;
    console.warn("Data Dragon download failed; using bundled sample metadata.", error);
    return sampleMeta;
  }
}

async function readCache(options: { ignoreAge?: boolean } = {}) {
  try {
    const raw = JSON.parse(await fs.readFile(dataDragonCachePath, "utf8")) as { cachedAt: number; meta: MetaPayload };
    if (!options.ignoreAge && Date.now() - raw.cachedAt > cacheMaxAgeMs) return null;
    return metaPayloadSchema.parse(raw.meta);
  } catch {
    return null;
  }
}

async function downloadMeta(): Promise<MetaPayload> {
  const versions = await fetchJson<string[]>("https://ddragon.leagueoflegends.com/api/versions.json");
  const version = versions[0] ?? preferredVersion;
  const [championPayload, itemPayload] = await Promise.all([
    fetchJson<DataDragonChampionResponse>(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`),
    fetchJson<DataDragonItemResponse>(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`)
  ]);

  return {
    version,
    champions: Object.values(championPayload.data).map((champion) => dataDragonChampionSchema.parse(champion)),
    items: Object.entries(itemPayload.data).map(([id, item]) =>
      dataDragonItemSchema.parse({
        id,
        name: item.name,
        plaintext: item.plaintext,
        description: stripHtml(item.description ?? ""),
        tags: item.tags ?? []
      })
    )
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

type DataDragonChampionResponse = {
  data: Record<string, unknown>;
};

type DataDragonItemResponse = {
  data: Record<
    string,
    {
      name: string;
      plaintext?: string;
      description?: string;
      tags?: string[];
    }
  >;
};
