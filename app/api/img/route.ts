import { after } from "next/server";
import { UA } from "@/lib/md";
export const maxDuration = 60;

const atHome = (u: URL) => u.hostname.endsWith(".mangadex.network");
const allowed = (u: URL) =>
  u.protocol === "https:" && !u.port && !u.username && !u.password &&
  (u.hostname === "uploads.mangadex.org" || atHome(u));
const fail = (status: number) => new Response("Gagal memuat gambar", { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  let url: URL;
  try { url = new URL(new URL(req.url).searchParams.get("u") || ""); } catch { return fail(400); }
  if (!allowed(url)) return fail(403);

  const start = Date.now();
  let finish!: (r: { success: boolean; bytes: number; cached: boolean }) => void;
  const done = new Promise<Parameters<typeof finish>[0]>((r) => (finish = r));
  const first = url;
  after(async () => {
    const result = await done;
    if (!atHome(first)) return;
    await fetch("https://api.mangadex.network/report", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA },
      body: JSON.stringify({ url: first.href, duration: Date.now() - start, ...result }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => {});
  });

  let bytes = 0, cached = false;
  const end = (success: boolean) => finish({ success, bytes, cached });
  try {
    let res: Response;
    for (let hop = 0; ; hop++) {
      res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(30000) });
      if (res.status < 300 || res.status >= 400) break;
      url = new URL(res.headers.get("location") || "", url);
      if (hop >= 3 || !allowed(url)) { end(false); return fail(502); }
    }
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !res.body || !type.startsWith("image/")) { end(false); return fail(res.status === 429 ? 429 : 502); }
    cached = (res.headers.get("x-cache") || "").startsWith("HIT");
    const reader = res.body.getReader();
    const body = new ReadableStream<Uint8Array>({
      async pull(c) {
        try {
          const { done: eof, value } = await reader.read();
          if (eof) { c.close(); end(true); return; }
          bytes += value.byteLength;
          c.enqueue(value);
        } catch (e) { end(false); c.error(e); }
      },
      cancel() { end(false); return reader.cancel(); },
    });
    const cover = url.hostname === "uploads.mangadex.org";
    return new Response(body, {
      headers: {
        "Content-Type": type,
        "Cache-Control": cover ? "public, max-age=86400, s-maxage=604800" : "public, max-age=86400, s-maxage=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch { end(false); return fail(502); }
}
