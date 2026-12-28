import type { Metadata, Viewport } from "next";
import Link from "next/link";
import BottomNav from "@/components/bottom-nav";
import Sync from "@/components/sync";
import Theme from "@/components/theme";
import "./globals.css";

export const metadata: Metadata = { title: "BacaKomik", description: "Baca manga dan komik dari MangaDex" };
export const viewport: Viewport = { viewportFit: "cover" };
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <Sync />
        <header className="border-b-4 border-current">
          <nav className="mx-auto flex max-w-5xl items-center gap-4 p-3 text-sm font-bold">
            <Link href="/" className="mr-auto -rotate-2 bg-[#ffd83d] px-2 text-lg text-black">BacaKomik</Link>
            <Theme />
          </nav>
        </header>
        <main className="mx-auto max-w-5xl p-3">{children}</main>
        <footer className="px-6 pt-6 pb-28 text-center text-xs opacity-70">
          Data dan gambar dari <a className="underline" href="https://mangadex.org">MangaDex</a>. Terjemahan milik grup scanlation masing-masing. Gratis, tanpa iklan.
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
