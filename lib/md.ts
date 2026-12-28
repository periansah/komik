import "server-only";
export const UA = process.env.MANGADEX_USER_AGENT || "BacaKomik/1.0 (Next.js reader)";
export const RATINGS = ["safe", "suggestive"];
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ApiError extends Error {
  constructor(public status: number, message: string, public retryAfter?: number) { super(message); }
}

// Pembatas per instance server: 5 req/detik, dan 40 req/menit untuk /at-home/server
const hits: Record<string, number[]> = { all: [], atHome: [] };
let blockedUntil = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function slot(atHome: boolean) {
  for (;;) {
    const now = Date.now();
    if (now < blockedUntil) throw new ApiError(429, "MangaDex membatasi request. Tunggu sebentar.", Math.ceil((blockedUntil - now) / 1000));
    hits.all = hits.all.filter((t) => now - t < 1000);
    hits.atHome = hits.atHome.filter((t) => now - t < 60000);
    if (atHome && hits.atHome.length >= 40) throw new ApiError(429, "Terlalu banyak chapter dibuka. Tunggu sebentar.", Math.ceil((60000 - (now - hits.atHome[0])) / 1000));
    if (hits.all.length < 5) {
      hits.all.push(now);
      if (atHome) hits.atHome.push(now);
      return;
    }
    await sleep(1000 - (now - hits.all[0]) + 10);
  }
}

const cache = new Map<string, { at: number; data: unknown }>();

export async function md<T = any>(path: string, params: Record<string, string | number | string[] | undefined> = {}, ttl = 300): Promise<T> {
  const url = new URL("https://api.mangadex.org" + path);
  for (const [k, v] of Object.entries(params)) {
    if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(k + "[]", x));
    else if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }
  const key = url.toString();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl * 1000) return hit.data as T;
  await slot(path.startsWith("/at-home/"));
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (res.status === 429) {
    const reset = Number(res.headers.get("x-ratelimit-retry-after")) * 1000;
    const wait = Number(res.headers.get("retry-after")) * 1000;
    blockedUntil = Math.max(reset, Date.now() + (wait || 10000));
    throw new ApiError(429, "MangaDex membatasi request. Tunggu sebentar.", Math.ceil((blockedUntil - Date.now()) / 1000));
  }
  if (!res.ok) throw new ApiError(res.status === 404 ? 404 : 502, res.status === 404 ? "Data tidak ditemukan." : "MangaDex sedang bermasalah.");
  const data = await res.json();
  if (cache.size >= 300) cache.delete(cache.keys().next().value!);
  cache.set(key, { at: Date.now(), data });
  return data as T;
}

export const proxied = (u: string) => "/api/img?u=" + encodeURIComponent(u);
const pick = (o: Record<string, string> = {}) => o.id || o.en || o["ja-ro"] || Object.values(o)[0] || "";

export function toManga(m: any) {
  const a = m.attributes;
  const rel = (type: string) => m.relationships.filter((r: any) => r.type === type && r.attributes);
  const file = rel("cover_art")[0]?.attributes.fileName;
  return {
    id: m.id as string,
    title: pick(a.title) || "Tanpa judul",
    cover: file ? proxied(`https://uploads.mangadex.org/covers/${m.id}/${file}.512.jpg`) : "",
    description: pick(a.description),
    status: a.status as string,
    authors: [...new Set<string>([...rel("author"), ...rel("artist")].map((r: any) => r.attributes.name))],
    genres: a.tags.filter((t: any) => t.attributes.group === "genre").map((t: any) => pick(t.attributes.name)) as string[],
  };
}

export async function getManga(id: string) {
  if (!UUID.test(id)) throw new ApiError(400, "ID tidak valid.");
  const { data } = await md(`/manga/${id}`, { includes: ["cover_art", "author", "artist"] }, 600);
  if (!RATINGS.includes(data.attributes.contentRating)) throw new ApiError(404, "Komik tidak tersedia.");
  return toManga(data);
}

export const groupsOf = (c: any): string[] =>
  c.relationships.filter((r: any) => r.type === "scanlation_group" && r.attributes).map((r: any) => r.attributes.name);

export async function reply(fn: () => Promise<unknown>, sMaxAge = 300) {
  try {
    return Response.json(await fn(), {
      headers: { "Cache-Control": sMaxAge ? `public, s-maxage=${sMaxAge}, stale-while-revalidate=60` : "no-store" },
    });
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError(502, "Gagal menghubungi MangaDex.");
    return Response.json({ error: err.message }, {
      status: err.status,
      headers: { "Cache-Control": "no-store", ...(err.retryAfter ? { "Retry-After": String(err.retryAfter) } : {}) },
    });
  }
}
