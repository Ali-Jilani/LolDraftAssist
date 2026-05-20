import type { AppData, DraftSnapshot, MetaPayload, Recommendation } from "../shared/types";

export type HealthPayload = {
  ok: boolean;
  platform: string;
  windowsHelperAvailable: boolean;
  timestamp: string;
};

export type WindowInfo = {
  handle: string;
  title: string;
  width: number;
  height: number;
};

export async function getHealth() {
  return apiGet<HealthPayload>("/api/health");
}

export async function getMeta() {
  return apiGet<MetaPayload>("/api/meta");
}

export async function refreshMeta() {
  return apiPost<MetaPayload>("/api/meta/refresh", {});
}

export async function getAppData() {
  return apiGet<AppData>("/api/app-data");
}

export async function saveAppData(data: AppData) {
  return apiPut<AppData>("/api/app-data", data);
}

export async function getWindows() {
  return apiGet<WindowInfo[]>("/api/windows");
}

export async function getDraftSnapshot(source: "auto" | "fixture" = "auto") {
  const suffix = source === "fixture" ? "?source=fixture" : "";
  return apiGet<DraftSnapshot>(`/api/draft/snapshot${suffix}`);
}

export async function getRecommendations(snapshot: DraftSnapshot) {
  return apiPost<Recommendation[]>("/api/recommendations", { snapshot });
}

async function apiGet<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return parseResponse<T>(response);
}

async function apiPost<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return parseResponse<T>(response);
}

async function apiPut<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return parseResponse<T>(response);
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(payload.error ?? `${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
}
