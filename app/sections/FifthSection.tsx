"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import MapView from "../components/MapViewLoader";
import StoneLantern from "../components/StoneLantern";
import { HORARIOS, IGLESIA, useProximoCulto } from "../data/horarios";

import { isDesktop } from "../lib/media";
gsap.registerPlugin(useGSAP, ScrollTrigger);

const GOLD = "#e8c9a0";

const FifthSection = () => {
  const rootRef = useRef<HTMLElement>(null);
  const proximo = useProximoCulto();

  useGSAP(
    () => {
      // En móvil los textos quedan estáticos (sin animación)
      if (!isDesktop()) return;
      gsap
        .timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top 65%" },
          defaults: { ease: "power3.out" },
        })
        .from(".horario-head", { y: 40, opacity: 0, duration: 0.9, stagger: 0.12 })
        .from(".horario-row", { x: -30, opacity: 0, duration: 0.7, stagger: 0.18, clearProps: "transform,opacity" }, "-=0.4")
        .from(".horario-leader", { scaleX: 0, duration: 0.8, stagger: 0.18, ease: "power2.inOut" }, "<0.1")
        .from(".horario-map", { y: 40, opacity: 0, duration: 1, clearProps: "transform,opacity" }, "<0.2");
    },
    { scope: rootRef },
  );

  return (
    <section
      id="horarios"
      data-nav-theme="dark"
      ref={rootRef}
      className="relative w-full overflow-hidden bg-[url('/assets/stone-wall.webp')] bg-cover bg-center bg-fixed text-[#f8f4ee]"
    >
      {/* Piedra oscura con linterna (igual que "Quiénes somos") */}
      <StoneLantern />
      {/* Sombra suave al entrar desde la sección beige del templo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/60 to-transparent" />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 px-6 py-24 md:px-12 md:py-32 lg:grid-cols-2 lg:gap-20">
        {/* ── Horarios ─────────────────────────────────────────────── */}
        <div>
          <p className="horario-head font-pinyon text-4xl md:text-5xl leading-none" style={{ color: GOLD }}>
            Te esperamos
          </p>
          <h2 className="horario-head font-luxury mt-4 text-4xl md:text-5xl lg:text-6xl leading-tight">
            Horarios de culto
          </h2>
          <p className="horario-head mt-4 flex items-center gap-2 text-sm text-stone-300/70">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {IGLESIA.direccion}
          </p>
          <div className="horario-head mt-2 flex items-center gap-5 text-sm text-stone-300/70">
            <a href={IGLESIA.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-[#e8c9a0]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#e8c9a0" aria-hidden><path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.2V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" /></svg>
              Facebook
            </a>
            <a href={IGLESIA.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-[#e8c9a0]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e8c9a0" strokeWidth="2" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.6" fill="#e8c9a0" />
              </svg>
              Instagram
            </a>
          </div>

          <ul className="mt-12 flex flex-col">
            {HORARIOS.map(({ dia, hora }, i) => {
              const destacado = proximo?.index === i;
              return (
                <li
                  key={dia}
                  className="horario-row group border-b border-white/10 py-6 first:border-t transition-[translate] duration-300 hover:translate-x-1"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-luxury text-2xl md:text-3xl uppercase tracking-[0.18em] transition-colors duration-300
                      ${destacado ? "text-white" : "text-stone-300/70 group-hover:text-white"}`}
                    >
                      {dia}
                    </span>
                    {/* Línea punteada tipo invitación */}
                    <span className="horario-leader mb-1.5 flex-1 origin-left border-b border-dotted border-[#e8c9a0]/30" />
                    <span
                      className={`font-luxury text-2xl md:text-3xl tabular-nums ${destacado ? "text-[#e8c9a0]" : "text-[#e8c9a0]/60"}`}
                    >
                      {hora}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-[10px] tracking-[0.35em] uppercase text-stone-400/70">
                      Culto
                    </span>
                    {destacado && proximo && (
                      <span className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.25em] uppercase text-[#e8c9a0]">
                        <span className="relative flex h-2 w-2">
                          <span
                            className={`absolute inset-0 rounded-full animate-ping ${proximo.enCurso ? "bg-green-400" : "bg-[#e8c9a0]"}`}
                          />
                          <span
                            className={`relative h-2 w-2 rounded-full ${proximo.enCurso ? "bg-green-500" : "bg-[#e8c9a0]"}`}
                          />
                        </span>
                        {proximo.enCurso ? proximo.label : `Próximo · ${proximo.label}`}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── Mapa enmarcado ───────────────────────────────────────── */}
        <div className="horario-map relative isolate h-105 overflow-hidden rounded-2xl border border-[#e8c9a0]/30 shadow-2xl shadow-black/60 lg:h-140">
          {/* Mapa en tonos oscuros: invierte los tiles y les da un toque cálido */}
          <div className="h-full w-full [&_.leaflet-tile-pane]:[filter:invert(0.92)_hue-rotate(180deg)_saturate(0.35)_sepia(0.25)_brightness(0.95)]">
            <MapView />
          </div>

          {/* Tarjeta flotante: cómo llegar */}
          <div className="absolute bottom-7 left-4 right-4 z-1000 rounded-xl border border-white/10 bg-black/70 p-4 backdrop-blur-md sm:right-auto sm:max-w-sm">
            <p className="text-[10px] tracking-[0.35em] uppercase text-[#e8c9a0]">
              Cómo llegar
            </p>
            <p className="font-luxury mt-1 text-lg leading-snug">{IGLESIA.direccion}</p>
            <div className="mt-3 flex gap-2">
              <a
                href={IGLESIA.fichaGoogle}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-full bg-[#e8c9a0] px-4 py-2 text-center text-[11px] font-semibold tracking-[0.15em] uppercase text-neutral-900 transition-colors hover:bg-white"
              >
                Google Maps
              </a>
              <a
                href={IGLESIA.waze}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-full border border-[#e8c9a0]/50 px-4 py-2 text-center text-[11px] font-semibold tracking-[0.15em] uppercase text-[#f8f4ee] transition-colors hover:bg-[#e8c9a0] hover:text-neutral-900"
              >
                Waze
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FifthSection;
