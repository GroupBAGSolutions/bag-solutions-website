import { attribution, getPhoto, searchPhotos, trackDownload, type Orientation, type UnsplashPhoto as Photo } from "@/lib/unsplash";
import type { Locale } from "@/i18n/config";
import { UnsplashImage } from "./UnsplashImage";

type Source =
  | { photo: Photo; id?: never; query?: never }
  | { id: string; photo?: never; query?: never }
  | { query: string; photo?: never; id?: never };

type Props = Source & {
  lang: Locale;
  /** Texto alternativo propio; si falta se usa el de Unsplash. */
  alt?: string;
  sizes?: string;
  orientation?: Orientation;
  priority?: boolean;
  className?: string;
};

const BY = { es: ["Foto de", "en"], en: ["Photo by", "on"] } as const;

/**
 * Foto de Unsplash con su atribución. Acepta una foto ya obtenida, un ID o una búsqueda
 * (toma el primer resultado). Sin UNSPLASH_ACCESS_KEY o si la API falla, no renderiza nada.
 */
export async function UnsplashPhoto({ lang, alt, sizes = "100vw", orientation, priority, className, ...src }: Props) {
  const photo = src.photo ?? (src.id ? await getPhoto(src.id) : (await searchPhotos(src.query!, { perPage: 1, orientation, lang }))[0]);
  if (!photo) return null;
  await trackDownload(photo);
  const a = attribution(photo);
  const [by, on] = BY[lang];
  return (
    <figure className={className ? `us-photo ${className}` : "us-photo"}>
      <UnsplashImage
        src={photo.urls.raw}
        width={photo.width}
        height={photo.height}
        alt={alt ?? photo.alt_description ?? ""}
        sizes={sizes}
        priority={priority}
        placeholderColor={photo.color}
      />
      <figcaption>
        {by}{" "}
        <a href={a.profileUrl} target="_blank" rel="noopener noreferrer">{a.name}</a>{" "}
        {on}{" "}
        <a href={a.unsplashUrl} target="_blank" rel="noopener noreferrer">Unsplash</a>
      </figcaption>
    </figure>
  );
}
