"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import WhellCapsule from "../components/WhellCapsule";
import { items } from "../data/items";

const pad = (n: number) => String(n).padStart(2, "0");

const FourthSection = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState(true);

  const anglePerStep = 360 / items.length;
  const rotation = -activeIndex * anglePerStep;
  const activeItem = items[activeIndex];

  const goTo = useCallback((index: number) => {
    setIsImageLoading(true);
    setActiveIndex((index + items.length) % items.length);
  }, []);
  const handleNext = useCallback(() => goTo(activeIndex + 1), [goTo, activeIndex]);
  const handlePrev = useCallback(() => goTo(activeIndex - 1), [goTo, activeIndex]);

  // ── Teclado (← →) cuando la sección ocupa el centro de la pantalla ──────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      if (r.top > mid || r.bottom < mid) return;
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, handlePrev]);

  // ── Deslizar con el dedo (móvil) ─────────────────────────────────────────
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) (dx < 0 ? handleNext : handlePrev)();
    touchX.current = null;
  };

  return (
    <div
      ref={rootRef}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative h-screen w-full overflow-hidden bg-[#0c0a08] text-white"
    >
      <div className="absolute inset-3 md:inset-4 z-0 overflow-hidden rounded-3xl md:rounded-4xl border border-[#e8c9a0]/20 bg-neutral-900">
        {/* Skeleton de carga */}
        {isImageLoading && (
          <div className="absolute inset-0 z-0 animate-pulse bg-neutral-800/80" />
        )}

        {/* Imagen de fondo */}
        <Image
          key={`img-${activeItem.id}`}
          src={activeItem.image}
          alt={activeItem.nombre}
          fill
          sizes="100vw"
          onLoad={() => setIsImageLoading(false)}
          className={`object-cover transition-all duration-700 ease-out ${
            isImageLoading ? "scale-105 blur-xl opacity-0" : "scale-100 blur-0 opacity-100"
          }`}
        />

        {/* Degradados para que el texto se lea sobre cualquier foto */}
        <div className="pointer-events-none absolute inset-0 bg-black/25 max-md:bg-black/50" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/85 via-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/70 to-transparent" />

        {/* ── Encabezado de la sección ─────────────────────────────── */}
        <div className="absolute left-6 top-20 z-20 md:left-16 md:top-24">
          <p className="font-pinyon text-4xl md:text-5xl leading-none text-[#e8c9a0]">
            Ministerios
          </p>
          <p className="mt-2 text-[10px] md:text-[11px] tracking-[0.4em] uppercase text-stone-300/70">
            Nuestras iglesias
          </p>
        </div>

        {/* ── Ministerio activo ────────────────────────────────────── */}
        {/* key → se vuelve a animar cada vez que cambia */}
        <div
          key={`txt-${activeItem.id}`}
          className="hero-fade-up max-md:animate-none! max-md:opacity-100! absolute left-6 right-6 top-1/2 z-20 -translate-y-1/2 md:left-16 md:right-auto md:max-w-xl"
          style={{ animationDuration: "0.7s" }}
        >
          <p className="font-luxury text-sm tracking-[0.35em] text-[#e8c9a0]/80 tabular-nums">
            {pad(activeIndex + 1)} <span className="text-white/30">/ {pad(items.length)}</span>
          </p>
          <div className="mt-4 flex items-center gap-3">
            <span className="h-px w-10 bg-[#e8c9a0]/70" />
            <span className="text-[11px] tracking-[0.3em] uppercase text-[#e8c9a0]">
              {activeItem.lema}
            </span>
          </div>
          <h2 className="font-luxury mt-3 text-5xl md:text-7xl leading-none">
            {activeItem.nombre}
          </h2>
          <p className="font-luxury mt-5 max-w-md text-base md:text-lg leading-relaxed text-stone-200/90">
            {activeItem.descripcion}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {activeItem.enConstruccion && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c9a0]/40 bg-[#e8c9a0]/10 px-4 py-2 text-xs tracking-[0.2em] uppercase text-[#e8c9a0] backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#e8c9a0]" />
                  <span className="relative h-2 w-2 rounded-full bg-[#e8c9a0]" />
                </span>
                En construcción
              </span>
            )}
            {activeItem.reunion && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c9a0]/30 bg-black/30 px-4 py-2 text-xs tracking-[0.2em] uppercase text-stone-200 backdrop-blur-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e8c9a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {activeItem.reunion}
              </span>
            )}
            {activeItem.facebook && (
              <a
                href={activeItem.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#e8c9a0] px-4 py-2 text-xs font-semibold tracking-[0.2em] uppercase text-neutral-900 transition-colors hover:bg-white"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.2V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" />
                </svg>
                Visitar en Facebook
              </a>
            )}
          </div>
        </div>

        {/* ── Rueda + flechas (desktop) ────────────────────────────── */}
        <div className="absolute -right-52 top-1/2 z-10 hidden -translate-y-1/2 items-center lg:flex">
          <div className="mr-6 flex flex-col gap-3 z-10">
            <ArrowButton direction="up" label="Iglesia anterior" onClick={handlePrev} />
            <ArrowButton direction="down" label="Siguiente iglesia" onClick={handleNext} />
          </div>
          <div className="relative">
            <WhellCapsule rotation={rotation} />
          </div>
        </div>

        {/* ── Puntos + flechas (abajo; en móvil reemplazan la rueda) ── */}
        <div className="absolute bottom-6 left-6 right-6 z-20 flex items-center justify-between md:bottom-10 md:left-16 md:right-auto md:gap-8">
          <div className="flex items-center gap-2">
            {items.map((item, i) => (
              <button
                key={item.id}
                onClick={() => goTo(i)}
                aria-label={`Ver ${item.lema}`}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === activeIndex ? "w-10 bg-[#e8c9a0]" : "w-4 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <div className="flex gap-2 lg:hidden">
            <ArrowButton direction="left" label="Iglesia anterior" onClick={handlePrev} />
            <ArrowButton direction="right" label="Siguiente iglesia" onClick={handleNext} />
          </div>
        </div>
      </div>
    </div>
  );
};

const ROTATE = { up: "-rotate-90", down: "rotate-90", left: "rotate-180", right: "" } as const;

const ArrowButton = ({
  direction,
  label,
  onClick,
}: {
  direction: keyof typeof ROTATE;
  label: string;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    aria-label={label}
    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#e8c9a0]/40 bg-black/30 text-[#e8c9a0] backdrop-blur-sm transition hover:scale-110 hover:bg-[#e8c9a0] hover:text-neutral-900"
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={ROTATE[direction]}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  </button>
);

export default FourthSection;
