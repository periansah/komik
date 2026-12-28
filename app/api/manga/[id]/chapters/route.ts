import { md, reply, getManga, groupsOf, RATINGS } from "@/lib/md";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = new URL(req.url).searchParams;
  const page = Math.min(Math.max(Number(p.get("page")) || 1, 1), 300);
  const wanted = p.get("lang");
  return reply(async () => {
    await getManga(id);
    const load = (lang: string) => md(`/manga/${id}/feed`, {
      limit: 30, offset: (page - 1) * 30,
      translatedLanguage: [lang],
      contentRating: RATINGS,
      includes: ["scanlation_group"],
      "order[volume]": "desc", "order[chapter]": "desc",
      includeExternalUrl: 0, includeEmptyPages: 0,
    });
    let lang = wanted === "en" ? "en" : "id";
    let res = await load(lang);
    if (!wanted && !res.total) res = await load((lang = "en"));
    return {
      lang,
      pages: Math.ceil(res.total / 30),
      items: res.data.map((c: any) => ({
        id: c.id, chapter: c.attributes.chapter, title: c.attributes.title, lang,
        date: c.attributes.publishAt, groups: groupsOf(c),
      })),
    };
  });
}
