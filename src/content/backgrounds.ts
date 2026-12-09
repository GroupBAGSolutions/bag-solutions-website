import data from "./backgrounds.json";

/**
 * Fotos de fondo por sección, elegidas con scripts/unsplash-backgrounds.mjs desde la API de Unsplash.
 * Clave de cada slot: "página/sección" (p. ej. "home/hero", "svc/web/faq", "post/senales-erp/article").
 */
export type BgPhoto = {
  id: string;
  raw: string;
  color: string | null;
  width: number;
  height: number;
  alt: string;
  author: string;
  profile: string;
  page: string;
  download: string;
  tracked: boolean;
};

export const BACKGROUNDS = data.slots as Record<string, BgPhoto>;

export const bgPhoto = (slot: string): BgPhoto | undefined => BACKGROUNDS[slot];

/** Parámetros UTM que Unsplash exige en los enlaces de atribución. */
export const UNSPLASH_UTM = "utm_source=bag_solutions_website&utm_medium=referral";
