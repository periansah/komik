# BacaKomik
Pembaca manga/komik: Next.js (App Router), TypeScript, Tailwind CSS, MangaDex API.

## Jalankan lokal (Node 20.9+)
    npm install
    cp .env.example .env.local
    npm run dev

## Deploy ke Vercel
1. Buat repo GitHub, lalu di folder proyek:
   `git init && git add . && git commit -m "awal" && git branch -M main`
   `git remote add origin https://github.com/USERNAME/bacakomik.git && git push -u origin main`
2. Buka vercel.com/new, impor repo tersebut (framework terdeteksi: Next.js).
3. Tambahkan Environment Variable `MANGADEX_USER_AGENT` (lihat `.env.example`).
4. Klik Deploy.

## Batasan yang perlu diketahui
- Pembatas rate (5 req/detik, at-home 40/menit) dan cache memori berlaku **per instance** serverless.
  Jika trafik ramai dan Vercel menjalankan banyak instance, pakai penyimpanan bersama (mis. Redis).
- Semua gambar lewat proxy, jadi memakai bandwidth Vercel. Pantau kuota paketmu.
- Patuhi ketentuan MangaDex: cantumkan kredit MangaDex dan grup scanlation, tanpa iklan atau fitur berbayar.

## Supabase (login email dan database)
1. Buat proyek di supabase.com, lalu jalankan `supabase/schema.sql` di **SQL Editor**.
2. **Authentication > Sign In / Providers > Email**: aktifkan. Matikan **Confirm email**, atau pasang SMTP sendiri
   (email bawaan Supabase sangat dibatasi dan tidak cocok untuk pengunjung umum).
3. **Authentication > URL Configuration**: Site URL `https://DOMAINMU`, Redirect URL `https://DOMAINMU/profil`.
4. Di Vercel isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, lalu Redeploy.

Belum ada fitur lupa kata sandi.
