"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { btn, Grid, State } from "@/components/ui";
import { load, remove } from "@/lib/store";
import type { Saved } from "@/lib/types";

export default function Collection() {
  const [data, set] = useState<{ marks: Saved[]; history: Saved[] }>();
  useEffect(() => {
    const read = () => set({ marks: load("bookmarks"), history: load("history") });
    read();
    addEventListener("store-sync", read);
    return () => removeEventListener("store-sync", read);
  }, []);
  if (!data) return <State />;
  return (
    <>
      <h1 className="mb-3 text-2xl font-black">Bookmark</h1>
      {data.marks.length ? <Grid items={data.marks} /> : <State empty="Belum ada bookmark. Buka komik lalu pilih Simpan bookmark." />}
      <h2 className="mb-2 mt-8 text-2xl font-black">Riwayat baca</h2>
      {!data.history.length ? <State empty="Belum ada riwayat. Chapter yang kamu buka muncul di sini." /> : (
        <>
          <ul className="mb-4 divide-y divide-current/20">
            {data.history.map((h) => (
              <li key={h.id}>
                <Link href={`/baca/${h.chapterId}`} className="block py-3">
                  <b>{h.title}</b>
                  <span className="block text-sm">{h.chapter ? `Chapter ${h.chapter}` : "Oneshot"}, halaman terakhir {(h.page || 0) + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <button className={btn} onClick={() => { remove("history", data.history.map((h) => h.id)); set({ ...data, history: [] }); }}>Hapus riwayat</button>
        </>
      )}
    </>
  );
}
