"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { btn, State, useApi } from "@/components/ui";
import { load, upsert } from "@/lib/store";
import type { Reading } from "@/lib/types";

function Page({ src, n, onFail }: { src: string; n: number; onFail: () => void }) {
  const [status, setStatus] = useState<"load" | "ok" | "error">("load");
  if (status === "error") return (
    <div className="grid min-h-80 place-content-center gap-3 text-center">
      <p>Halaman {n} gagal dimuat.</p>
      <button className={btn} onClick={onFail}>Coba lagi</button>
    </div>
  );
  return (
    <div className={status === "load" ? "relative min-h-80" : "relative"}>
      {status === "load" && <p className="absolute inset-0 grid animate-pulse place-content-center">Memuat halaman {n}…</p>}
      <Image unoptimized loading="lazy" src={src} alt={`Halaman ${n}`} width={900} height={1300} className="relative h-auto w-full"
        onLoad={() => setStatus("ok")} onError={() => setStatus("error")} />
    </div>
  );
}

function Reader({ id }: { id: string }) {
  const [attempt, setAttempt] = useState(0);
  const { data, error, retry } = useApi<Reading>(`/api/chapter/${id}${attempt ? `?fresh=${attempt}` : ""}`);
  const [mode, setMode] = useState<"scroll" | "page">("scroll");
  const [page, setPage] = useState(0);
  const total = data?.pages.length || 0;
  const turn = useCallback((d: number) => setPage((p) => Math.min(Math.max(p + d, 0), Math.max(total - 1, 0))), [total]);
  // Ambil ulang URL at-home; "key" baru memaksa gambar dimuat lagi
  const refetch = () => setAttempt((a) => a + 1);

  useEffect(() => {
    try { if (localStorage.getItem("mode") === "page") setMode("page"); } catch {}
    const old = load("history").find((x) => x.chapterId === id);
    if (old?.page) setPage(old.page);
  }, [id]);

  useEffect(() => {
    if (data) upsert("history", { ...data.manga, chapterId: id, chapter: data.chapter, page, at: Date.now() });
  }, [data, id, page]);

  useEffect(() => {
    if (mode !== "page") return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [mode, turn]);

  if (!data) return <State error={error} retry={retry} />;

  const nav = (
    <div className="my-3 flex justify-between gap-2">
      {data.prev ? <Link className={btn} href={`/baca/${data.prev}`}>Chapter sebelumnya</Link> : <span />}
      {data.next && <Link className={btn} href={`/baca/${data.next}`}>Chapter berikutnya</Link>}
    </div>
  );
  const src = (u: string) => (attempt ? `${u}&r=${attempt}` : u);
  const current = Math.min(page, total - 1);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/komik/${data.manga.id}`} className="font-bold underline">{data.manga.title}</Link>
      <h1 className="text-xl font-black">{data.chapter ? `Chapter ${data.chapter}` : "Oneshot"}</h1>
      <p className="text-xs opacity-70">Scanlation: {data.groups.join(", ") || "tanpa grup"}. Sumber: MangaDex.</p>
      <select aria-label="Mode baca" className="mt-2" value={mode} onChange={(e) => {
        setMode(e.target.value as "scroll" | "page");
        try { localStorage.setItem("mode", e.target.value); } catch {}
      }}>
        <option value="scroll">Scroll vertikal</option>
        <option value="page">Per halaman</option>
      </select>
      {nav}
      {!total ? <State empty="Chapter ini tidak punya halaman di MangaDex." /> : mode === "scroll" ? (
        data.pages.map((u, i) => <Page key={src(u)} src={src(u)} n={i + 1} onFail={refetch} />)
      ) : (
        <>
          <Page key={src(data.pages[current])} src={src(data.pages[current])} n={current + 1} onFail={refetch} />
          <div className="sticky bottom-0 flex items-center justify-between bg-inherit py-3 backdrop-blur">
            <button className={btn} disabled={current === 0} onClick={() => turn(-1)}>Halaman sebelumnya</button>
            <span className="text-sm">{current + 1} / {total}</span>
            <button className={btn} disabled={current === total - 1} onClick={() => turn(1)}>Halaman berikutnya</button>
          </div>
        </>
      )}
      {nav}
    </div>
  );
}

export default function Page_() {
  const { id } = useParams<{ id: string }>();
  return <Reader key={id} id={id} />;
}
