"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, utils } from "animejs";
import { ProcessArt } from "./ProcessArt";

/* Punto de lectura al 65 % del alto de la ventana: la línea llega a cada etapa justo cuando aparece. */
const READ = 0.65;

/**
 * Línea de tiempo de «Cómo trabajamos». La columna izquierda (head) lleva un escenario fijo que
 * muestra la ilustración de la etapa a la que llegó la línea; en móvil cada etapa trae la suya.
 */
export function ProcessSteps({ steps, receives, head }: { steps: string[][]; receives: string; head: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrap.current!;
    const line = root.querySelector<HTMLElement>(".steps-line")!;
    const fill = root.querySelector<HTMLElement>(".steps-fill")!;
    const items = [...root.querySelectorAll<HTMLElement>(".step")];
    const arts = [...stage.current!.querySelectorAll<SVGElement>(".pa")];
    const fit = () => (line.style.bottom = `${items.at(-1)!.offsetHeight - 14}px`);

    // Etapa activa: la última cuyo inicio ya cruzó el punto de lectura
    let active = 0;
    const pick = () => {
      let i = 0;
      items.forEach((s, j) => {
        if (s.getBoundingClientRect().top <= innerHeight * READ) i = j;
      });
      if (i === active) return;
      active = i;
      arts.forEach((a, j) => a.classList.toggle("on", j === i));
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fit();
      fill.style.transform = "scaleY(1)";
      items.forEach((s) => s.classList.add("on"));
      pick();
      addEventListener("scroll", pick, { passive: true });
      return () => removeEventListener("scroll", pick);
    }

    const paint = () => {
      const r = line.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * READ - r.top) / r.height));
      fill.style.transform = `scaleY(${p})`;
      pick();
    };
    const ro = new ResizeObserver(() => {
      fit();
      paint();
    });
    ro.observe(root);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        paint();
      });
    };
    addEventListener("scroll", onScroll, { passive: true });

    // Las etapas que aún no alcanza la línea se ocultan y aparecen (fade) al llegar a ella
    const pending = items.filter((s) => s.getBoundingClientRect().top > innerHeight * READ);
    items.filter((s) => !pending.includes(s)).forEach((s) => s.classList.add("on"));
    utils.set(pending, { opacity: 0, y: 28 });
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          e.target.classList.add("on");
          animate(e.target, { opacity: 1, y: 0, duration: 1000, ease: "outExpo" });
        }),
      { rootMargin: `0px 0px -${Math.round((1 - READ) * 100)}% 0px` },
    );
    pending.forEach((s) => io.observe(s));

    return () => {
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", onScroll);
      utils.set(items, { opacity: 1, y: 0 });
    };
  }, []);

  return (
    <>
      <div className="process-head">
        {head}
        <div className="pstage" ref={stage} aria-hidden="true">
          {steps.map(([h], i) => (
            <ProcessArt key={h} k={i} className={i === 0 ? "on" : ""} />
          ))}
        </div>
      </div>
      <div className="steps-wrap" ref={wrap}>
        <span className="steps-line" aria-hidden="true">
          <span className="steps-fill" style={{ transform: "scaleY(0)" }} />
        </span>
        <ol className="steps">
          {steps.map(([h, p, d], i) => (
            <li className="step" key={h}>
              <div className="step-art" aria-hidden="true">
                <ProcessArt k={i} />
              </div>
              <h3>{h}</h3>
              <p>{p}</p>
              <p className="deliv">
                <span className="mono">{receives}</span>
                <strong>{d}</strong>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
