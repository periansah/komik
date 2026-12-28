"use client";
export default function Theme() {
  return (
    <button aria-label="Ganti mode gelap atau terang" className="text-xl" onClick={() => {
      const dark = document.documentElement.classList.toggle("dark");
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
    }}>◐</button>
  );
}
