"use client";

import React, { useEffect, useRef } from "react";

// ── Partículas: posiciones "aleatorias" pero deterministas (mismo resultado en
// servidor y cliente → sin hydration mismatch). mulberry32 usa solo enteros.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(7);
const r = (min: number, max: number) => Math.round((min + rand() * (max - min)) * 100) / 100;

const PARTICLES = Array.from({ length: 26 }, () => ({
  left: r(2, 98), // %
  bottom: r(-5, 45), // %
  size: r(2, 5), // px
  duration: r(12, 24), // s
  delay: -r(0, 24), // s (negativo → ya en movimiento al cargar)
  drift: r(-60, 60), // px de deriva horizontal
  opacity: r(0.35, 0.85),
}));

/** 3 · Polvo de luz flotando */
export const HeroParticles = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 z-10 hidden overflow-hidden desk:block">
    {PARTICLES.map((p, i) => (
      <span
        key={i}
        className="hero-particle"
        style={
          {
            left: `${p.left}%`,
            bottom: `${p.bottom}%`,
            width: p.size,
            height: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            "--drift": `${p.drift}px`,
            "--o": p.opacity,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);

/** 2 · Indicador de scroll (se desvanece al bajar) */
export const HeroScrollHint = () => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const FADE_PX = 180; // se desvanece por completo a los 180px de scroll
    const update = () => {
      const p = Math.min(window.scrollY / FADE_PX, 1);
      el.style.opacity = String(1 - p);
      el.style.transform = `translate(-50%, ${p * 20}px)`;
      el.style.pointerEvents = p >= 1 ? "none" : "";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      ref={wrapRef}
      className="absolute z-40 bottom-5 left-1/2 hidden desk:block"
      style={{ transform: "translate(-50%, 0)" }}
    >
      <a
        href="#nosotros"
        aria-label="Desliza para ver más"
        className="hero-fade-up nodesk:animate-none! nodesk:opacity-100! flex flex-col items-center gap-1 text-stone-200
        [text-shadow:0_2px_8px_rgba(0,0,0,0.6)] hover:text-white transition-colors"
        style={{ animationDelay: "2.6s" }}
      >
        <span className="font-pinyon text-2xl leading-none">Desliza</span>
        <span className="relative h-12 w-px overflow-hidden bg-white/25">
          <span className="hero-scroll-dot absolute left-1/2 -translate-x-1/2 h-3 w-px bg-white" />
        </span>
      </a>
    </div>
  );
};

/** Versículo completo (abajo a la izquierda) */
export const HeroVerse = () => (
  <figure
    className="hero-fade-up nodesk:animate-none! nodesk:opacity-100! absolute z-40 bottom-8 left-5 md:bottom-12 md:left-12
    max-w-[16rem] md:max-w-xs border-l border-white/40 pl-4
    text-stone-200 [text-shadow:0_2px_8px_rgba(0,0,0,0.6)]"
    style={{ animationDelay: "2.2s" }}
  >
    <blockquote className="font-serif italic text-sm md:text-base leading-relaxed text-stone-200/90">
      “Señor, ¿a quién iremos? Tú tienes palabras de vida eterna.”
    </blockquote>
    <figcaption className="mt-2 text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-stone-300/70">
      Juan 6:68
    </figcaption>
  </figure>
);
