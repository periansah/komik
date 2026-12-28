import { md, reply, toManga, RATINGS, UUID } from "@/lib/md";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const q = (p.get("q") || "").slice(0, 100);
  const status = p.get("status") || "";
  const lang = p.get("lang") || "";
  const page = Math.min(Math.max(Number(p.get("page")) || 1, 1), 400);
  const order = p.get("sort") === "latest" ? "latestUploadedChapter" : q ? "relevance" : "followedCount";
  return reply(async () => {
    const res = await md("/manga", {
      limit: 24, offset: (page - 1) * 24, title: q,
      [`order[${order}]`]: "desc",
      includes: ["cover_art"],
      contentRating: RATINGS,
      availableTranslatedLanguage: ["id", "en"].includes(lang) ? [lang] : ["id", "en"],
      includedTags: p.getAll("genre").filter((g) => UUID.test(g)).slice(0, 10),
      status: ["ongoing", "completed", "hiatus", "cancelled"].includes(status) ? [status] : [],
      hasAvailableChapters: "true",
    });
    return { items: res.data.map(toManga), pages: Math.ceil(Math.min(res.total, 9600) / 24) };
  });
}
