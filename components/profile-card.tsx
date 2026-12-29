"use client";

import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export default function ProfileCard({ user }: { user: User }) {
  const name =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Pengguna";

  const avatar = user.user_metadata?.avatar_url;

  async function logout() {
    const db = supabase();
    if (!db) return;

    const { error } = await db.auth.signOut();

    if (error) {
      alert("Gagal keluar: " + error.message);
    }
  }

  return (
    <div className="w-full rounded-xl border-2 border-black bg-white p-5 text-black shadow-md dark:border-white/30 dark:bg-neutral-900 dark:text-white">
      <div className="flex flex-col items-center gap-3">
        {avatar ? (
          <img
            src={avatar}
            alt="Foto profil"
            className="h-20 w-20 rounded-full border-2 border-black object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#ffd83d] text-3xl font-black text-black">
            {name.charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <h2 className="text-xl font-black">{name}</h2>
          <p className="text-sm opacity-70">{user.email}</p>
        </div>

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
          Akun aktif
        </span>

        <button
          onClick={logout}
          className="mt-2 w-full rounded-md border-2 border-red-500 px-4 py-2 font-bold text-red-600 hover:bg-red-50"
        >
          Keluar dari akun
        </button>
      </div>
    </div>
  );
}
