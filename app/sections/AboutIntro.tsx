"use client";

import { useRef } from "react";
import StoneLantern from "../components/StoneLantern";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { isDesktop } from "../lib/media";
gsap.registerPlugin(useGSAP, ScrollTrigger);

const PILARES = [
  {
    numero: "I",
    titulo: "Adoración",
    texto: "Un encuentro sincero con Dios en cada culto.",
  },
  {
    numero: "II",
    titulo: "Enseñanza",
    texto: "Crecer en la Palabra, para la vida diaria.",
  },
  {
    numero: "III",
    titulo: "Comunión",
    texto:
      "Llevar fe, esperanza y transformación a las familias de nuestra comunidad.",
  },
];

/** "Quiénes somos": responde a la pregunta del hero, justo después de él. */
const AboutIntro = () => {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // En móvil los textos quedan estáticos (sin animación)
      if (!isDesktop()) return;
      gsap
        .timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
          defaults: { ease: "power3.out" },
        })
        .from(".about-reveal", { y: 40, opacity: 0, duration: 0.9, stagger: 0.15 })
        .from(".about-pillar", { y: 40, opacity: 0, duration: 0.8, stagger: 0.18 }, "-=0.4")
        .from(".about-pillar-line", { scaleX: 0, duration: 0.6, stagger: 0.18 }, "<0.3");
    },
    { scope: rootRef },
  );

  return (
    <section
      id="nosotros"
      data-nav-theme="dark"
      ref={rootRef}
      className="relative w-full overflow-hidden bg-[url('/assets/stone-wall.webp')] bg-cover bg-center bg-fixed"
    >
      {/* Piedra oscura con linterna que sigue al cursor */}
      <StoneLantern />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 md:px-12 pt-24 md:pt-36 pb-12 md:pb-16 text-center text-[#f8f4ee]">
        <p className="about-reveal font-pinyon text-4xl md:text-5xl text-[#e8c9a0] leading-none">
          Quiénes somos
        </p>
        <h2 className="about-reveal font-luxury text-3xl md:text-5xl lg:text-6xl leading-tight mt-4">
          Una familia que adora,
          <br />
          aprende y sirve
        </h2>
        <p className="about-reveal font-luxury mx-auto mt-5 max-w-xl text-sm md:text-lg text-stone-300/80">
          Somos una iglesia evangélica pentecostal en la comuna de El Bosque,
          Santiago de Chile: un lugar para crecer en la Palabra, servir con
          amor y vivir en comunión.
        </p>

        <ul className="mt-14 md:mt-20 grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-white/10">
          {PILARES.map((pilar) => (
            <li
              key={pilar.titulo}
              className="about-pillar flex flex-col items-center px-6 lg:px-10"
            >
              <span className="font-luxury text-sm tracking-[0.4em] text-[#e8c9a0]/80">
                {pilar.numero}
              </span>
              <span className="about-pillar-line my-4 block h-px w-12 origin-center bg-[#e8c9a0]/60" />
              {/* "!" porque globals.css fija h3 a 1rem en pantallas < 1000px */}
              <h3 className="font-luxury text-2xl! md:text-3xl! tracking-[0.15em] uppercase">
                {pilar.titulo}
              </h3>
              <p className="font-luxury mt-3 max-w-[28ch] text-sm md:text-base leading-relaxed text-stone-300/80">
                {pilar.texto}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default AboutIntro;
