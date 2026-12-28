import type { Saved } from "./types";
import { merge } from "./merge";
export type Box = "bookmarks" | "history";

export function loadAll(box: Box): Saved[] {
  try {
    const v = JSON.parse(localStorage.getItem(box) || "[]");
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
export const load = (box: Box) => loadAll(box).filter((x) => !x.deleted);

export function write(box: Box, list: Saved[]) {
  try { localStorage.setItem(box, JSON.stringify(list)); } catch {}
}
function change(box: Box, items: Saved[]) {
  write(box, merge(loadAll(box), items));
  dispatchEvent(new Event("store-change"));
}
export const upsert = (box: Box, item: Saved) => change(box, [item]);
export const remove = (box: Box, ids: string[]) =>
  change(box, ids.map((id) => ({ id, title: "", cover: "", at: Date.now(), deleted: true })));
