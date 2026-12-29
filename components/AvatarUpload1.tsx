'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

// Potong tengah jadi persegi 256px, simpan sebagai JPEG kecil
async function kecilkan(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const sisi = Math.min(img.width, img.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 256, 256);
  ctx.drawImage(img, (img.width - sisi) / 2, (img.height - sisi) / 2, sisi, sisi, 0, 0, 256, 256);
  return new Promise((ok, gagal) =>
    canvas.toBlob((b) => (b ? ok(b) : gagal(new Error('Gambar gagal diproses'))), 'image/jpeg', 0.85),
  );
}

export default function AvatarUpload({ supabase }: { supabase: SupabaseClient }) {
  const [url, setUrl] = useState<string | null>(null);
  const [huruf, setHuruf] = useState('?');
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUrl(data.user?.user_metadata.avatar_url ?? null);
      setHuruf(data.user?.email?.[0].toUpperCase() ?? '?');
    });
  }, [supabase]);

  async function simpan(file: File | null) {
    setSibuk(true);
    setPesan('');
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error('Silakan masuk dulu');
      const path = `${data.user.id}/avatar.jpg`;
      const bucket = supabase.storage.from('avatars');
      let baru: string | null = null;

      if (file) {
        const { error } = await bucket.upload(path, await kecilkan(file), {
          upsert: true,
          contentType: 'image/jpeg',
        });
        if (error) throw error;
        baru = `${bucket.getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
      } else {
        const { error } = await bucket.remove([path]);
        if (error) throw error;
      }

      const { error } = await supabase.auth.updateUser({ data: { avatar_url: baru } });
      if (error) throw error;
      setUrl(baru);
      setPesan(baru ? 'Foto profil disimpan' : 'Foto profil dihapus');
    } catch (e) {
      setPesan(`Gagal: ${e instanceof Error ? e.message : 'coba lagi'}`);
    } finally {
      setSibuk(false);
    }
  }

  function pilih(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) simpan(file);
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      {url ? (
        <img src={url} alt="Foto profil" className="h-24 w-24 rounded-full object-cover" />
      ) : (
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-neutral-700 text-3xl font-semibold text-white">
          {huruf}
        </div>
      )}
      <div className="flex gap-4 text-sm">
        <label className="cursor-pointer rounded-lg border px-4 py-2 focus-within:ring-2">
          {sibuk ? 'Menyimpan...' : url ? 'Ganti foto' : 'Unggah foto'}
          <input type="file" accept="image/*" className="sr-only" onChange={pilih} disabled={sibuk} />
        </label>
        {url && (
          <button type="button" onClick={() => simpan(null)} disabled={sibuk} className="px-2 py-2 underline">
            Hapus
          </button>
        )}
      </div>
      <p role="status" className="min-h-5 text-sm">{pesan}</p>
    </div>
  );
}
