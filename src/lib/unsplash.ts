import "server-only";

/**
 * Cliente de la API de Unsplash (solo servidor: la Access Key nunca llega al navegador).
 *
 * Variables de entorno:
 *   UNSPLASH_ACCESS_KEY  Obligatoria para consultar la API (cabecera `Authorization: Client-ID …`).
 *   UNSPLASH_APP_ID      ID de la aplicación en unsplash.com/oauth/applications (referencia).
 *   UNSPLASH_SECRET_KEY  Solo para el flujo OAuth de usuarios; las consultas públicas no la usan.
 *
 * Sin UNSPLASH_ACCESS_KEY todas las funciones devuelven null/[] y el sitio sigue funcionando.
 *
 * Pautas de Unsplash que este módulo cumple:
 *   - Hotlinking: las imágenes se sirven desde images.unsplash.com (ver UnsplashImage).
 *   - Atribución al fotógrafo y a Unsplash con utm_source/utm_medium (attribution()).
 *   - Registro de descarga al usar una foto (trackDownload()).
 */

const API = "https://api.unsplash.com";
const UTM = "utm_source=bag_solutions_website&utm_medium=referral";

export const unsplashEnv = {
  appId: process.env.UNSPLASH_APP_ID,
  accessKey: process.env.UNSPLASH_ACCESS_KEY,
  secretKey: process.env.UNSPLASH_SECRET_KEY,
};

export const unsplashEnabled = Boolean(unsplashEnv.accessKey);

export type UnsplashPhoto = {
  id: string;
  width: number;
  height: number;
  color: string | null;
  blur_hash: string | null;
  description: string | null;
  alt_description: string | null;
  urls: { raw: string; full: string; regular: string; small: string; thumb: string };
  links: { html: string; download_location: string };
  user: { name: string; username: string; links: { html: string } };
};

export type Orientation = "landscape" | "portrait" | "squarish";

type CacheOpts = {
  /** Segundos de revalidación. Por defecto la respuesta se fija en el build (sitio estático). */
  revalidate?: number;
};

async function api<T>(path: string, params: Record<string, string | number | undefined> = {}, opts: CacheOpts = {}): Promise<T | null> {
  if (!unsplashEnv.accessKey) return null;
  const url = new URL(path, API);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Client-ID ${unsplashEnv.accessKey}`, "Accept-Version": "v1" },
      ...(opts.revalidate !== undefined ? { next: { revalidate: opts.revalidate } } : { cache: "force-cache" as const }),
    });
    if (!res.ok) {
      console.warn(`[unsplash] ${res.status} ${res.statusText} en ${url.pathname}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn("[unsplash] error de red", err);
    return null;
  }
}

/** Busca fotos por texto. `lang` permite buscar en español (es) además de inglés. */
export async function searchPhotos(
  query: string,
  { perPage = 10, page = 1, orientation, lang, ...cache }: { perPage?: number; page?: number; orientation?: Orientation; lang?: string } & CacheOpts = {},
): Promise<UnsplashPhoto[]> {
  const data = await api<{ results: UnsplashPhoto[] }>(
    "/search/photos",
    { query, per_page: perPage, page, orientation, lang, content_filter: "high" },
    cache,
  );
  return data?.results ?? [];
}

/** Una foto concreta por su ID (el que aparece al final de la URL de unsplash.com/photos/…). */
export function getPhoto(id: string, cache: CacheOpts = {}): Promise<UnsplashPhoto | null> {
  return api<UnsplashPhoto>(`/photos/${encodeURIComponent(id)}`, {}, cache);
}

/** Fotos aleatorias (con caché por defecto, así que cambian solo al reconstruir o revalidar). */
export async function getRandomPhotos(
  { query, count = 1, orientation, ...cache }: { query?: string; count?: number; orientation?: Orientation } & CacheOpts = {},
): Promise<UnsplashPhoto[]> {
  const data = await api<UnsplashPhoto[]>("/photos/random", { query, count, orientation, content_filter: "high" }, cache);
  return data ?? [];
}

/**
 * Registra el uso de la foto en Unsplash (obligatorio según sus pautas al usar una imagen).
 * Con caché: se notifica una vez por build/revalidación, no en cada visita.
 */
export async function trackDownload(photo: UnsplashPhoto): Promise<void> {
  const loc = photo.links.download_location;
  if (!loc.startsWith(`${API}/`)) return;
  await api<unknown>(loc.slice(API.length));
}

/** Enlaces de atribución con los parámetros UTM que exige Unsplash. */
export function attribution(photo: UnsplashPhoto) {
  return {
    name: photo.user.name,
    profileUrl: `${photo.user.links.html}?${UTM}`,
    unsplashUrl: `https://unsplash.com/?${UTM}`,
    photoUrl: `${photo.links.html}?${UTM}`,
  };
}
