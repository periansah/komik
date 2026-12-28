"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { btn, Grid, Pager, State, useApi } from "@/components/ui";
import { STATUS, type Manga } from "@/lib/types";

function Search() {
  const router = useRouter();
  const params = useSearchParams();
  const query = params.toString();
  const tags = useApi<{ id: string; name: string }[]>("/api/tags");
  const { data, error, retry } = useApi<{ items: Manga[]; pages: number }>(`/api/manga?${query}`);
  const genres = params.getAll("genre");

  return (
    <>
      <form key={query} className="mb-5 space-y-3" onSubmit={(e) => {
        e.preventDefault();
        const next = new URLSearchParams();
        new FormData(e.currentTarget).forEach((v, k) => v && next.append(k, String(v)));
        router.push(`/cari?${next}`);
      }}>
        <input type="search" name="q" defaultValue={params.get("q") || ""} placeholder="Judul komik" aria-label="Judul komik" className="w-full" />
        <div className="flex flex-wrap gap-2">
          <select name="status" aria-label="Status" defaultValue={params.get("status") || ""}>
            <option value="">Semua status</option>
            {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <select name="lang" aria-label="Bahasa chapter" defaultValue={params.get("lang") || ""}>
            <option value="">Indonesia dan Inggris</option>
            <option value="id">Indonesia</option>
            <option value="en">Inggris</option>
          </select>
          <button className={btn + " bg-[#ffd83d] text-black"}>Cari</button>
        </div>
        <details open={genres.length > 0}>
          <summary className="cursor-pointer font-bold">Genre</summary>
          {!tags.data ? <State error={tags.error} retry={tags.retry} /> : !tags.data.length ? <State empty="Genre belum tersedia." /> : (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {tags.data.map((t) => (
                <label key={t.id}><input type="checkbox" name="genre" value={t.id} defaultChecked={genres.includes(t.id)} /> {t.name}</label>
              ))}
            </div>
          )}
        </details>
      </form>
      {!data ? <State error={error} retry={retry} /> : !data.items.length ? <State empty="Tidak ada hasil. Coba kurangi filter." /> : (
        <>
          <Grid items={data.items} />
          <Pager page={Number(params.get("page")) || 1} pages={data.pages} go={(p) => {
            const next = new URLSearchParams(query);
            next.set("page", String(p));
            router.push(`/cari?${next}`);
          }} />
        </>
      )}
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<State />}><Search /></Suspense>;
}
