"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";

/**
 * Imagen de Unsplash servida directamente desde images.unsplash.com (hotlinking, como pide Unsplash).
 * El loader usa su redimensionado dinámico (imgix) en lugar del optimizador de Next.
 */
const unsplashLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  return url.toString();
};

/** `placeholderColor`: color dominante de la foto (photo.color), visible mientras carga. */
export function UnsplashImage({ alt, placeholderColor, style, ...props }: Omit<ImageProps, "loader"> & { placeholderColor?: string | null }) {
  return <Image {...props} alt={alt} loader={unsplashLoader} style={{ backgroundColor: placeholderColor ?? undefined, ...style }} />;
}
