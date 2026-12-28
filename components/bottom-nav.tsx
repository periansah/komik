"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Beranda", d: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
  { href: "/cari", label: "Cari", d: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5" },
  { href: "/simpan", label: "Koleksi", d: "M6 3h12v18l-6-4-6 4z" },
  { href: "/profil", label: "Profil", d: "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 7 0 0 1 16 0" },
];

export default function BottomNav() {
  const path = usePathname();
  if (path.startsWith("/baca/")) return null; // reader tetap penuh
  return (
    <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-current bg-[#f3f5fa] pb-[env(safe-area-inset-bottom)] dark:bg-[#10142a]">
      <ul className="mx-auto flex max-w-md">
        {items.map((i) => {
          const active = path === i.href;
          return (
            <li key={i.href} className="flex-1">
              <Link href={i.href} aria-current={active ? "page" : undefined} className="flex flex-col items-center gap-1 py-2 text-xs font-bold">
                <span className={`rounded-full px-4 py-1 ${active ? "bg-[#ffd83d] text-black" : ""}`}>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={i.d} /></svg>
                </span>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
