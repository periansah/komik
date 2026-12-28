export type Manga = { id: string; title: string; cover: string; description: string; status: string; authors: string[]; genres: string[] };
export type Chapter = { id: string; chapter: string | null; title: string | null; lang: string; date: string; groups: string[] };
export type Reading = { manga: { id: string; title: string; cover: string }; chapter: string | null; lang: string; groups: string[]; pages: string[]; prev: string | null; next: string | null };
export type Saved = { id: string; title: string; cover: string; chapterId?: string; chapter?: string | null; page?: number; at: number; deleted?: boolean };
export const STATUS: Record<string, string> = { ongoing: "Berlanjut", completed: "Tamat", hiatus: "Hiatus", cancelled: "Dibatalkan" };
