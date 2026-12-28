"use client";
import { useState } from "react";
import { btn, State } from "@/components/ui";
import { supabase, useUser } from "@/lib/supabase";

const field = "w-full rounded-md border-2 border-current bg-transparent px-3 py-2";

export default function Profile() {
  const user = useUser();
  const [isNew, setNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (user === undefined) return <State />;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const db = supabase();
    if (!db) return setMessage("Login belum diatur oleh pemilik situs.");
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setMessage("");
    const { data, error } = isNew
      ? await db.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/profil` } })
      : await db.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMessage(isNew ? `Gagal mendaftar: ${error.message}` : "Gagal masuk. Periksa email dan kata sandi.");
    else if (isNew && !data.session) setMessage("Cek email kamu untuk konfirmasi, lalu masuk.");
  };

  return (
    <div className="mx-auto flex max-w-xs flex-col items-center gap-3 py-12 text-center">
      {user ? (
        <>
          <h1 className="text-2xl font-black">Profil</h1>
          <p>{user.email}</p>
          <button className={btn} onClick={() => supabase()?.auth.signOut()}>Keluar</button>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-black">{isNew ? "Daftar akun" : "Masuk"}</h1>
          <form onSubmit={submit} className="w-full space-y-3">
            <input className={field} type="email" name="email" required autoComplete="email" placeholder="Email" aria-label="Email" />
            <input className={field} type="password" name="password" required minLength={8} autoComplete={isNew ? "new-password" : "current-password"} placeholder="Kata sandi (min. 8 karakter)" aria-label="Kata sandi" />
            <button disabled={busy} className={btn + " w-full bg-[#ffd83d] text-black"}>{busy ? "Memproses…" : isNew ? "Daftar" : "Masuk"}</button>
          </form>
          <button className="text-sm underline" onClick={() => { setNew(!isNew); setMessage(""); }}>
            {isNew ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
          </button>
        </>
      )}
      {message && <p role="alert">{message}</p>}
      <p className="text-xs opacity-70">Setelah masuk, bookmark dan riwayat baca disinkronkan ke akunmu.</p>
    </div>
  );
}
