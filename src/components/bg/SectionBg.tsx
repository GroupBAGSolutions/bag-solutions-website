import { bgPhoto } from "@/content/backgrounds";

export type BgFocus = "right" | "left" | "center" | "top";

const WIDTHS = [640, 960, 1280, 1600, 2000];

/** URL de Unsplash redimensionada y desaturada en origen (el tinte de marca lo pone el CSS). */
const src = (raw: string, w: number) => `${raw}&w=${w}&q=45&fm=webp&fit=crop&sat=-100`;

/**
 * Foto de fondo sutil de una sección (decorativa: aria-hidden y alt vacío).
 * Va como primer hijo de un <section>; .sbg la ubica detrás del contenido con un tinte violeta,
 * bordes difuminados (máscara) y deriva con el scroll (MotionRoot). Créditos en /creditos.
 */
export function SectionBg({ slot, focus = "right", eager = false }: { slot: string; focus?: BgFocus; eager?: boolean }) {
  const p = bgPhoto(slot);
  if (!p) return null;
  return (
    <div className="sbg" data-focus={focus} aria-hidden="true">
      <div className="sbg-in">
        {/* eslint-disable-next-line @next/next/no-img-element -- hotlink directo a Unsplash, sin optimizador */}
        <img
          src={src(p.raw, 1280)}
          srcSet={WIDTHS.map((w) => `${src(p.raw, w)} ${w}w`).join(", ")}
          sizes="100vw"
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority="low"
        />
      </div>
    </div>
  );
}
