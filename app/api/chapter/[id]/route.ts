import { md, reply, getManga, groupsOf, proxied, ApiError, UUID } from "@/lib/md";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fresh = new URL(req.url).searchParams.has("fresh");
  return reply(async () => {
    if (!UUID.test(id)) throw new ApiError(400, "ID tidak valid.");
    const { data: c } = await md(`/chapter/${id}`, { includes: ["scanlation_group"] }, 600);
    const mangaId = c.relationships.find((r: any) => r.type === "manga").id;
    const lang: string = c.attributes.translatedLanguage;
    const manga = await getManga(mangaId);
    const agg = await md(`/manga/${mangaId}/aggregate`, { translatedLanguage: [lang] }, 300);
    const list = Object.values<any>(agg.volumes)
      .flatMap((v) => Object.values<any>(v.chapters))
      .sort((a, b) => (parseFloat(a.chapter) || 0) - (parseFloat(b.chapter) || 0));
    const i = list.findIndex((x) => x.id === id || x.others.includes(id));
    // Cache URL at-home hanya 5 menit; "fresh" tetap dibatasi minimal 30 detik
    const home = await md(`/at-home/server/${id}`, {}, fresh ? 30 : 300);
    return {
      manga: { id: manga.id, title: manga.title, cover: manga.cover },
      chapter: c.attributes.chapter, lang, groups: groupsOf(c),
      pages: home.chapter.data.map((f: string) => proxied(`${home.baseUrl}/data/${home.chapter.hash}/${f}`)),
      prev: i > 0 ? list[i - 1].id : null,
      next: i >= 0 && i < list.length - 1 ? list[i + 1].id : null,
    };
  }, fresh ? 0 : 60);
}
