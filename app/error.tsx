"use client";
import { State } from "@/components/ui";
export default function Error({ reset }: { reset: () => void }) {
  return <State error="Halaman ini gagal ditampilkan." retry={reset} />;
}
