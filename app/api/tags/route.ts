import { md, reply } from "@/lib/md";
export const dynamic = "force-dynamic";

export async function GET() {
  return reply(async () => {
    const res = await md("/manga/tag", {}, 86400);
    return res.data
      .filter((t: any) => t.attributes.group === "genre")
      .map((t: any) => ({ id: t.id, name: t.attributes.name.en }))
      .sort((a: any, b: any) => a.name.localeCompare(b.name));
  }, 86400);
}
