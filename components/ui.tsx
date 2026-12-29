"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Manga, Saved } from "@/lib/types";

export const btn =
  "rounded-md border-2 border-current px-3 py-2 text-sm font-bold disabled:opacity-30";

export function useApi<T>(url: string) {
  const [state, set] = useState<{
    url: string;
    data?: T;
    error?: string;
  }>({ url: "" });

  const [n, setN] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();

    set({ url: "" });

    fetch(url, { signal: ctl.signal })
      .then(async (r) => {
        const json = await r.json().catch(() => null);
        const wait = r.headers.get("retry-after");

        if (!r.ok || !json) {
          throw new Error(
            (json?.error || "Gagal memuat data.") +
              (wait ?  Coba lagi dalam ${wait} detik. : "")
          );
        }

        set({ url, data: json });
      })
      .catch((e) => {
        if (!ctl.signal.aborted) {
          set({ url, error: e.message });
        }
      });

    return () => ctl.abort();
  }, [url, n]);

  const current = state.url === url;

  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    retry: useCallback(() => setN((x) => x + 1), []),
  };
}

export function State({
  error,
  retry,
  empty,
}: {
  error?: string;
  retry?: () => void;
  empty?: string;
}) {
  return (
    <div role="status" className="py-16 text-center">
      <p className={!error && !empty ? "animate-pulse" : ""}>
        {error  empty  "Memuat…"}
      </p>

      {error && (
        <button className={btn + " mt-4"} onClick={retry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function Grid({ items }: { items: (Manga | Saved)[] }) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {items.map((m) => (
        <li key={m.id}>
          <Link href={/komik/${m.id}} className="block">
            <div className="relative aspect-[2/3] overflow-hidden rounded border-2 border-black bg-black/10 dark:border-white/30">
              {m.cover && (
                <Image
                  unoptimized
                  fill
                  loading="lazy"
                  src={m.cover}
                  alt=""
                  className="object-cover"
                />
              )}
            </div>

            <span className="mt-1 line-clamp-2 text-sm font-semibold">
              {m.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Pager({
  page,
  pages,
  go,
}: {
  page: number;
  pages: number;
  go: (p: number) => void;
}) {
  if (pages < 2) return null;

  return (
    <div className="mt-6 flex items-center justify-center gap-4">
      <button
        className={btn}
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        Sebelumnya
      </button>

      <span className="text-sm">
        {page} / {pages}
      </span>

      <button
        className={btn}
        disabled={page >= pages}
        onClick={() => go(page + 1)}
      >
        Berikutnya
      </button>
    </div>
  );
}
