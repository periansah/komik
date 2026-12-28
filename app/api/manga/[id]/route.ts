import { getManga, reply } from "@/lib/md";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return reply(() => getManga(id), 600);
}
