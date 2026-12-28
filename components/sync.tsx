"use client";
import { useEffect } from "react";
import { merge } from "@/lib/merge";
import { loadAll, write } from "@/lib/store";
import { supabase, useUser } from "@/lib/supabase";

export default function Sync() {
  const id = useUser()?.id;
  useEffect(() => {
    if (!id) return;
    // Ganti akun di perangkat yang sama: jangan campur data akun sebelumnya
    try {
      const owner = localStorage.getItem("owner");
      if (owner && owner !== id) { write("bookmarks", []); write("history", []); }
      localStorage.setItem("owner", id);
    } catch {}
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    const sync = async () => {
      try {
        const db = supabase();
        if (!db) return;
        const found = await db.from("koleksi").select("data").eq("user_id", id).maybeSingle();
        if (found.error || !active) return; // jangan menimpa data jika gagal dibaca
        const data = {
          bookmarks: merge(found.data?.data?.bookmarks || [], loadAll("bookmarks")),
          history: merge(found.data?.data?.history || [], loadAll("history")),
        };
        const stored = await db.from("koleksi").upsert({ user_id: id, data, updated_at: new Date().toISOString() });
        if (stored.error || !active) return;
        write("bookmarks", merge(loadAll("bookmarks"), data.bookmarks));
        write("history", merge(loadAll("history"), data.history));
        dispatchEvent(new Event("store-sync"));
      } catch {} // offline: data lokal tetap dipakai, dicoba lagi nanti
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(sync, 2000); };
    sync();
    addEventListener("store-change", later);
    addEventListener("focus", later);
    return () => {
      active = false;
      clearTimeout(timer);
      removeEventListener("store-change", later);
      removeEventListener("focus", later);
    };
  }, [id]);
  return null;
}
