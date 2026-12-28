"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { btn, Pager, State, useApi } from "@/components/ui";
import { load, remove, upsert } from "@/lib/store";
import { STATUS, type Chapter, type Manga } from "@/lib/types";

export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);
  const [lang, setLang] = useState("");
  const [marked, setMarked] = useState(false);
  const info = useApi<Manga>(`/api/manga/${id}`);
  const list = useApi<{ items: Chapter[]; pages: number; lang: string }>(`/api/manga/${id}/chapters?page=${page}&lang=${lang}`);
  useEffect(() => {
    const read = () => setMarked(load("bookmarks").some((x) => x.id === id));
    read();
    addEventListener("store-sync", read);
    return () => removeEventListener("store-sync", read);
  }, [id]);
  const m = info.data;
  if (!m) return <State error={info.error} retry={info.retry} />;

  const toggle = () => {
    if (marked) remove("bookmarks", [id]);
    else upsert("bookmarks", { id, title: m.title, cover: m.cover, at: Date.now() });
    setMarked(!marked);
  };

  return (
    <>
      <div className="flex gap-4">
        {m.cover && <Image unoptimized src={m.cover} alt={`Cover ${m.title}`} width={512} height={728} className="h-fit w-32 rounded border-2 border-current sm:w-52" />}
        <div className="space-y-2">
          <h1 className="text-2xl font-black">{m.title}</h1>
          <p className="text-sm">Author: {m.authors.join(", ") || "tidak diketahui"}</p>
          <p className="text-sm">Status: {STATUS[m.status] || m.status}</p>
          <p className="text-sm">Genre: {m.genres.join(", ") || "tidak ada"}</p>
          <button className={btn} aria-pressed={marked} onClick={toggle}>{marked ? "Hapus bookmark" : "Simpan bookmark"}</button>
        </div>
      </div>
      <p className="my-4 max-w-prose whitespace-pre-line">{m.description || "Belum ada sinopsis."}</p>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xl font-black">Daftar chapter</h2>
        <select aria-label="Bahasa chapter" value={lang || list.data?.lang || "id"} onChange={(e) => { setLang(e.target.value); setPage(1); }}>
          <option value="id">Indonesia</option>
          <option value="en">Inggris</option>
        </select>
      </div>
      {!list.data ? <State error={list.error} retry={list.retry} /> : !list.data.items.length ? <State empty="Belum ada chapter dalam bahasa ini." /> : (
        <>
          <ul className="divide-y divide-current/20">
            {list.data.items.map((c) => (
              <li key={c.id}>
                <Link href={`/baca/${c.id}`} className="block py-3">
                  <b>{c.chapter ? `Chapter ${c.chapter}` : "Oneshot"}</b> {c.title}
                  <span className="block text-xs opacity-70">Scanlation: {c.groups.join(", ") || "tanpa grup"}. {new Date(c.date).toLocaleDateString("id-ID")}. Via MangaDex</span>
                </Link>
              </li>
            ))}
          </ul>
          <Pager page={page} pages={list.data.pages} go={setPage} />
        </>
      )}
    </>
  );
}
