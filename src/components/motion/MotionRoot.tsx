"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Movimiento global (todo con transform, opacity y clip-path; nada si hay reduced-motion):
 *  - Scroll suave con Lenis (solo puntero fino).
 *  - Coreografía de entrada: [data-reveal] y los fondos .sbg reciben .in al entrar en pantalla;
 *    el CSS define cada variante (títulos, tarjetas, filas con línea, fondos). Tras la entrada se
 *    marca .done para devolverle al elemento sus transiciones propias (hover, etc.).
 *  - Deriva de los fondos fotográficos: cada .sbg-in se desplaza según el avance de su sección.
 *  El HTML llega visible desde el servidor: solo se ocultan los elementos que aún están bajo
 *  el borde de la ventana, así que no hay saltos ni contenido escondido sin JS.
 */
export function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    if (reduced() || !matchMedia("(pointer: fine)").matches) return;
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -(navH + 24) }, lerp: 0.12 });
    return () => lenis.destroy();
  }, []);

  // Entradas
  useEffect(() => {
    if (reduced()) return;
    const root = document.documentElement;
    const all = [...document.querySelectorAll<HTMLElement>("[data-reveal], .sbg")];
    const below = (el: HTMLElement) => el.getBoundingClientRect().top > innerHeight * 0.92;
    const pending = all.filter(below);
    for (const el of all) {
      if (el.dataset.reveal) el.style.setProperty("--rd", el.dataset.reveal);
      if (!pending.includes(el)) el.classList.add("in", "done");
    }
    root.classList.add("motion");

    const finish = (el: HTMLElement) => {
      const ms = 1400 + (Number(el.dataset.reveal) || 0) * 90;
      window.setTimeout(() => el.classList.add("done"), ms);
    };
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          const el = e.target as HTMLElement;
          el.classList.add("in");
          finish(el);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    pending.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      all.forEach((el) => el.classList.add("in", "done"));
    };
  }, [pathname]);

  // Deriva de los fondos con el scroll (solo los visibles; un rAF por cuadro como máximo)
  useEffect(() => {
    if (reduced()) return;
    const layers = [...document.querySelectorAll<HTMLElement>(".sbg-in")];
    if (!layers.length) return;
    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) visible.add(el);
        else visible.delete(el);
      }),
    );
    // El observer vigila al contenedor .sbg; cada host se traduce a su capa interna
    const byHost = new Map(layers.map((l) => [l.parentElement!, l]));
    byHost.forEach((_, host) => io.observe(host));

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      for (const host of visible) {
        const layer = byHost.get(host);
        // Tras un refresco del árbol (HMR, navegación) la capa puede ya no estar en el documento
        if (!layer || !host.isConnected) continue;
        const r = host.getBoundingClientRect();
        const p = (vh - r.top) / (vh + r.height); // 0 al entrar por abajo, 1 al salir por arriba
        const y = Math.max(-64, Math.min(64, (0.5 - p) * 128));
        layer.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}
