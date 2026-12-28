import type { Saved } from "./types";

// Per komik, data dengan waktu "at" terbaru yang menang (termasuk penghapusan)
export function merge(a: Saved[], b: Saved[]): Saved[] {
  const map = new Map<string, Saved>();
  for (const x of [...a, ...b]) {
    const old = map.get(x.id);
    if (!old || x.at > old.at) map.set(x.id, x);
  }
  return [...map.values()].sort((x, y) => y.at - x.at).slice(0, 300);
}
