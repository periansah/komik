"use client";
import { Grid, State, useApi } from "@/components/ui";
import type { Manga } from "@/lib/types";

function Section({ title, sort }: { title: string; sort: string }) {
  const { data, error, retry } = useApi<{ items: Manga[] }>(`/api/manga?sort=${sort}`);
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-2xl font-black">{title}</h2>
      {!data ? <State error={error} retry={retry} /> : data.items.length ? <Grid items={data.items.slice(0, 12)} /> : <State empty="Belum ada komik." />}
    </section>
  );
}

export default function Home() {
  return (<><Section title="Komik populer" sort="popular" /><Section title="Update terbaru" sort="latest" /></>);
}
