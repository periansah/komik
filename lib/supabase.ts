"use client";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let client: SupabaseClient | null = null;

export function supabase() {
  if (!url || !key || typeof window === "undefined") return null;
  return (client ??= createClient(url, key, { auth: { flowType: "pkce" } }));
}

// undefined = masih memuat, null = belum masuk
export function useUser() {
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    const db = supabase();
    if (!db) { setUser(null); return; }
    const { data } = db.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}
