"use client";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";
import { useGSAP } from "@gsap/react";

import { DESKTOP_QUERY } from "../lib/media";
gsap.registerPlugin(ScrollTrigger);

// `focus` = punto de la foto que se mantiene visible dentro del arco
// (object-position: "x% y%"). Ajústalo si alguien queda cortado.
const SLIDES = [
  { src: "/assets/img/1.webp", focus: "48% 40%" }, // escenario
  { src: "/assets/img/2.webp", focus: "50% 35%" }, // pastores con la torta
  { src: "/assets/img/3.webp", focus: "35% 50%" }, // adoración
  { src: "/assets/img/4.webp", focus: "50% 50%" }, // cena
  { src: "/assets/img/5.webp", focus: "38% 60%" }, // culto al aire libre
  { src: "/assets/img/6.webp", focus: "50% 65%" }, // foto grupal
  { src: "/assets/img/7.webp", focus: "45% 55%" }, // predicación
];

// Collage del celular: verticales altas, horizontales anchas
//   5 5
//   2 3
//   2 1
//   7 7
//   4 6
//   4 6
const MOBILE_COLLAGE = [
  { i: 4, span: "col-span-2 row-span-2" },
  { i: 1, span: "row-span-2" },
  { i: 2, span: "" },
  { i: 0, span: "" },
  { i: 6, span: "col-span-2 row-span-2" },
  { i: 3, span: "row-span-2" },
  { i: 5, span: "row-span-2" },
];

const pad = (n: number) => String(n).padStart(2, "0");

const SecondSection = () => {
  const galleryRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // ── Galería horizontal: los arcos se deslizan siguiendo el scroll ────────
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(DESKTOP_QUERY, () => {
        const track = trackRef.current;
        if (!track) return;
        const distance = () => track.scrollWidth - window.innerWidth;
        const setProgress = gsap.quickSetter(".arch-progress", "scaleX");

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: galleryRef.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => setProgress(self.progress),
          },
        });

        // Profundidad: la foto se mueve un poco dentro de su arco
        gsap.utils.toArray<HTMLElement>(".arch-photo").forEach((photo) => {
          gsap.fromTo(
            photo,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: photo.parentElement,
                containerAnimation: slide,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      });
    },
    { scope: galleryRef },
  );

  // ── Cursor ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const overlay = document.querySelector(".img-overlay") as HTMLElement;
    gsap.set(".cursor", { opacity: 0 });

    const xTo = gsap.quickTo(".cursor", "x", {
      duration: 0.35,
      ease: "power3",
    });
    const yTo = gsap.quickTo(".cursor", "y", {
      duration: 0.35,
      ease: "power3",
    });

    const moveCursor = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (overlay) {
        const r = overlay.getBoundingClientRect();
        overlay.style.setProperty("--x", `${e.clientX - r.left}px`);
        overlay.style.setProperty("--y", `${e.clientY - r.top}px`);
      }
    };

    // La luz solo se abre con el cursor DENTRO de la sección (antes se
    // asomaba desde "Quiénes somos" y quedaba cortada en el borde).
    const lamp = { r: 0 };
    const setRadius = () => overlay?.style.setProperty("--r", `${lamp.r}px`);

    const onEnter = () => {
      gsap.to(".cursor", { opacity: 1, duration: 0.3 });
      gsap.to(lamp, { r: 240, duration: 0.5, ease: "power2.out", onUpdate: setRadius });
    };
    const onLeave = () => {
      gsap.to(".cursor", { opacity: 0, duration: 0.3 });
      gsap.to(lamp, { r: 0, duration: 0.4, ease: "power2.in", onUpdate: setRadius });
    };
    const sec = document.querySelector(".img-overlay");

    sec?.addEventListener("mouseenter", onEnter);
    sec?.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousemove", moveCursor);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      sec?.removeEventListener("mouseenter", onEnter);
      sec?.removeEventListener("mouseleave", onLeave);
      gsap.killTweensOf(lamp);
    };
  }, []);

  return (
    <>
      <div className="cursor" />

      {/* ── Sección principal ─────────────────────────────────────────── */}
      <main className='img-overlay relative w-full bg-[url("/assets/stone-wall.webp")] bg-cover bg-center bg-fixed z-10'>
        {/* Texto */}
        <section className="relative z-10 flex w-full flex-col items-center justify-center overflow-hidden px-6 pt-4 pb-16 md:pb-24">
          {/* Adorno que une con "Quiénes somos" */}
          <div aria-hidden className="mb-10 flex items-center gap-4 md:mb-14">
            <span className="block h-px w-16 bg-linear-to-r from-transparent to-[#e8c9a0]/60 md:w-28" />
            <span className="block h-2 w-2 rotate-45 border border-[#e8c9a0]/80" />
            <span className="block h-px w-16 bg-linear-to-l from-transparent to-[#e8c9a0]/60 md:w-28" />
          </div>

          {/* Comillas decorativas */}
          <span aria-hidden className="font-luxury -mb-6 select-none text-7xl leading-none text-[#e8c9a0]/50 md:-mb-10 md:text-9xl">
            &ldquo;
          </span>
          <blockquote className="font-luxury italic text-stone-100 lg:text-5xl md:text-4xl text-[1.6rem] leading-snug text-center text-balance">
            Por tanto, aceptaos los unos a los otros,
            {/* en móvil el texto fluye solo (el salto forzado lo cortaba mal) */}
            <br className="hidden desk:block" />{" "}
            como también Cristo nos aceptó.
          </blockquote>

          <div className="mt-6 flex items-center gap-4">
            <span className="block h-px w-10 bg-[#e8c9a0]/50 md:w-16" />
            <span className="font-pinyon text-3xl md:text-4xl leading-none text-[#e8c9a0]">
              Romanos 15:7
            </span>
            <span className="block h-px w-10 bg-[#e8c9a0]/50 md:w-16" />
          </div>
        </section>

        {/* Galería: arcos en horizontal */}
        <section
          id="galeria"
          ref={galleryRef}
          className="relative w-full overflow-hidden pb-16 desk:flex desk:h-screen desk:items-center desk:pb-0"
        >
          <div
            ref={trackRef}
            className="hidden desk:flex md:items-center md:gap-[3vw] md:px-[8vw] md:will-change-transform"
          >
            {/* Panel de introducción */}
            <div className="hidden shrink-0 md:block md:w-[26vw]">
              <p className="font-pinyon text-5xl lg:text-6xl leading-none text-[#e8c9a0]">Momentos</p>
              <p className="font-luxury mt-3 text-xs tracking-[0.4em] uppercase text-stone-300/80">
                de nuestra iglesia
              </p>
              <span className="mt-6 block h-px w-20 bg-linear-to-r from-[#e8c9a0]/70 to-transparent" />
              <p className="font-luxury mt-6 max-w-[26ch] text-base leading-relaxed text-stone-300/70">
                Cultos, celebraciones y encuentros que guardamos en el corazón.
              </p>
              <p className="mt-8 flex items-center gap-3 text-[10px] tracking-[0.35em] uppercase text-[#e8c9a0]/70">
                Sigue bajando
                <svg width="22" height="10" viewBox="0 0 22 10" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M0 5h20M16 1l4 4-4 4" />
                </svg>
              </p>
            </div>

            {SLIDES.map(({ src, focus }, i) => (
              <figure key={src} className="shrink-0">
                <div
                  className={`relative overflow-hidden border border-[#e8c9a0]/50
                  shadow-[0_30px_60px_-25px_rgba(0,0,0,0.9)] md:h-[62vh] md:w-[clamp(240px,21vw,380px)]`}
                  style={{ borderRadius: "999px 999px 14px 14px" }}
                >
                  {/* más ancha que el arco para el efecto de profundidad */}
                  <div className="arch-photo absolute inset-y-0 -inset-x-[10%]">
                    <Image
                      src={src}
                      alt={`Culto en la Iglesia Imep Central, El Bosque (foto ${i + 1})`}
                      fill
                      sizes="(min-width: 768px) 26vw, 80vw"
                      className="object-cover"
                      style={{ objectPosition: focus }}
                    />
                  </div>
                  {/* filete interior dorado */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-2 border border-[#e8c9a0]/25"
                    style={{ borderRadius: "999px 999px 10px 10px" }}
                  />
                </div>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span className="font-luxury text-sm tabular-nums tracking-[0.2em] text-[#e8c9a0]">
                    {pad(i + 1)}
                  </span>
                  <span className="h-px flex-1 bg-linear-to-r from-[#e8c9a0]/40 to-transparent" />
                </figcaption>
              </figure>
            ))}
          </div>

          {/* ── Móvil: collage estático con todas las fotos ─────────────── */}
          <div className="px-5 md:px-10 desk:hidden">
            <div className="mb-6 text-center">
              <p className="font-pinyon text-4xl md:text-5xl leading-none text-[#e8c9a0]">Momentos</p>
              <p className="font-luxury mt-2 text-[10px] tracking-[0.35em] uppercase text-stone-300/80">
                de nuestra iglesia
              </p>
            </div>
            <div className="mx-auto grid max-w-3xl auto-rows-[118px] grid-cols-2 gap-2.5 sm:auto-rows-[170px] md:auto-rows-[210px] md:gap-4">
              {MOBILE_COLLAGE.map(({ i, span }) => (
                <div
                  key={SLIDES[i].src}
                  className={`relative overflow-hidden rounded-xl border border-[#e8c9a0]/30 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] ${span}`}
                >
                  <Image
                    src={SLIDES[i].src}
                    alt={`Culto en la Iglesia Imep Central, El Bosque (foto ${i + 1})`}
                    fill
                    sizes="(max-width: 1023px) 70vw, 1px"
                    className="object-cover"
                    style={{ objectPosition: SLIDES[i].focus }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Barra de avance (desktop) */}
          <div className="absolute bottom-[6vh] left-1/2 hidden h-px w-[30vw] -translate-x-1/2 bg-white/10 desk:block">
            <div className="arch-progress h-full origin-left scale-x-0 bg-[#e8c9a0]" />
          </div>
        </section>
      </main>
    </>
  );
};

export default SecondSection;
