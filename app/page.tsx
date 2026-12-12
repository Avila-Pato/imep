"use client";

import Image from "next/image";
import gsap from "gsap";
import { useEffect } from "react";
import { SplitText } from "gsap/all";
import Navbar from "./components/navbar";
import SecondSection from "./sections/SecondSection";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ArrowDecorative from "./components/ArrowDecorative";
import ThirdSection from "./sections/ThirdSection";
import FourthSection from "./sections/FourthSection";
import FifthSection from "./sections/FifthSection";
import AboutIntro from "./sections/AboutIntro";
import { lenisRef } from "./lib/lenis";
import { onSiteReady } from "./lib/siteReady";
import SiteLoader from "./components/SiteLoader";
import Footer from "./components/Footer";
import { HeroParticles, HeroScrollHint, HeroVerse } from "./components/HeroExtras";

import { isDesktop } from "./lib/media";
gsap.registerPlugin(SplitText);
gsap.registerPlugin(ScrollTrigger);


export default function Home() {
  // Efecto para las imagenes
  useEffect(() => {
    // En móvil el hero es estático: se muestra todo de inmediato
    if (!isDesktop()) {
      gsap.set([".shape", ".bee"], { opacity: 1, y: 0, scale: 1 });
      return;
    }
    // estado inicial ya, animación cuando termine la pantalla de carga
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(
      ".shape",
      { y: 200, opacity: 0, scale: 1.2 },
      { y: 0, opacity: 1, scale: 1, duration: 1.8, ease: "back.inOut(0.7)" },
      "-=0.7",
    ).fromTo(
      ".bee",
      { y: 250, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: "back.inOut(0.7)" },
      "-=0.7",
    );
    const off = onSiteReady(() => tl.play());
    return () => {
      off();
      tl.kill();
    };
  }, []);

  // Efecto para el texto
  useEffect(() => {
    const animProps = (delay: number) => ({
      type: "chars" as const,
      autoSplit: true,
      onSplit: (self: { chars: Element[] }) => {
        gsap.from(self.chars, {
          opacity: 0,
          scale: 0,
          y: 20,
          rotationX: 90,
          transformOrigin: "0% 50% -50",
          duration: 0.6,
          ease: "back.out(1.7)",
          stagger: 0.03,
          delay,
        });
      },
    });
    // En móvil el texto queda estático
    if (!isDesktop()) return;
    let splits: SplitText[] = [];
    const off = onSiteReady(() => {
      splits = [SplitText.create(".p_text_1", animProps(0)), SplitText.create(".p_text_2", animProps(0.9))];
    });
    return () => {
      off();
      splits.forEach((s) => s.revert());
    };
  }, []);

  //Efecto para scroll

  useEffect(() => {
    //isntanacia a lenis
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
      smoothWheel: true,
      anchors: true, // links "#seccion" del navbar con scroll suave
  })

  lenisRef.current = lenis
  // sin scroll mientras está la pantalla de carga
  lenis.stop()
  const offReady = onSiteReady(() => lenis.start())

  //actalizar scrolltriger cuando Lenis haga scroll
  lenis.on("scroll", ScrollTrigger.update)

  // funcion que se ejecuta en cada frame
  const update = (timer: number) => {
    lenis.raf(timer * 1000)
  }

  //GSAP controla el render de lenis
  gsap.ticker.add(update)
  //Evita que GSAP  intente retrasos
  gsap.ticker.lagSmoothing(0)

  //Limpiar lenis
  return () => {
    offReady()
    gsap.ticker.remove(update)
    lenis.destroy()
    lenisRef.current = null
  }

    }, [])

  return (
    <>
    <SiteLoader />
    <main id="inicio" data-nav-theme="dark" className="scene  w-full relative  h-[80vh] md:h-screen overflow-hidden bg-[url('/assets/landscape2.webp')] bg-no-repeat bg-cover">
      {/* Gradiente inferior que fusiona con la sección siguiente */}
      <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none z-30" style={{ background: "linear-gradient(to bottom, transparent, black)" }} />
      <Navbar />
      <HeroParticles />
      <HeroScrollHint />
      <HeroVerse />

      {/* Título en móvil: se lee en orden y sin animaciones */}
      <div className="absolute inset-x-0 top-[14%] md:top-[12%] z-30 px-6 text-center text-stone-100 xl:hidden [text-shadow:0_4px_16px_rgba(0,0,0,0.55)]">
        <p className="font-luxury text-2xl md:text-4xl tracking-wide text-stone-200">¿A quién</p>
        <h1 className="font-luxury mt-1 text-[2.9rem] md:text-7xl leading-[1.02] tracking-wide">
          iremos
          <br />
          nosotros<span className="font-pinyon">?</span>
        </h1>
        <span className="mx-auto mt-5 block h-px w-14 bg-linear-to-r from-transparent via-[#e8c9a0]/80 to-transparent" />
      </div>

      <section className="w-full h-full  flex justify-center items-center text-center
       md:translate-y-32 
      sm:-translate-y-20 xl:translate-y-0 xl:-translate-x-2 md:-translate-x-12 ">
      <div className="p_text_1 hidden xl:block absolute lg:top-[55%] lg:left-[20%]
       xl:left-auto xl:right-[57%] xl:top-[75%] sm:left-[10%] sm:top-[70%]
        md:top-[60%] md:left-[10%]  top-[35%] left-[2%] 
         md:translate-x-20 xl:translate-x-0
       xl:-translate-y-60 md:-translate-y-45  
       z-30  text-stone-200 tracking-wide [text-shadow:2px_4px_12px_rgba(0,0,0,0.5)]">
        <h2 className="xl:text-8xl lg:text-7xl md:text-6xl text-[1.5rem] text-center font-luxury">
          A
          <br />
          quién
        </h2>
        <div className="flex justify-center">
        <p className=" font-serif italic text-md">Juan 6:67,68</p>
        </div>
      </div>

      <div className=" p_text_2 hidden xl:block absolute lg:top-[6%]
       xl:top-[16%] md:top-[8%]
       top-[20%] left-[24%] sm:left-[30%] sm:top-[50%]
       xl:left-[37%] 2xl:left-[40%] 
       z-5
       text-stone-200  lg:text-[6rem] 
       md:text-[6rem] sm:text-[3rem] text-[2.3rem]
        font-luxury leading-none
       transform scale-x-[1.2]
       origin-left tracking-wide
        [text-shadow:2px_4px_12px_rgba(0,0,0,0.5)]">
        <h1>
          Iremos
          <br />
          Nosotros 
          <strong className="font-pinyon">
            ?
          </strong>
        </h1>
      </div>
      </section>

      {/* Oveja sobre el pasto.
          hero-sheep.webp y hero-grass.webp son capas del MISMO lienzo (5709×1978), así que van
          superpuestas al mismo tamaño y encajan solas. El pasto se alargó a la derecha
          con un reflejo de su borde, para poder mover la pieza sin que se vea cortado.
          Una sola pieza que escala junta en cualquier pantalla (--w = ancho del lienzo):
          - --w = 104% del ancho del hero, pero no más de 1.68× su alto (en pantallas
            anchas no crece hasta tapar el título) ni menos de 1.43× su alto (en
            pantallas angostas/altas no queda diminuta)
          - la oveja (centro en x = 21.69% del lienzo) queda en --cx: al centro en
            celular/tablet y un poco a la derecha en escritorio (lado del título);
            si hiciera falta, se corre lo justo para que el pasto llegue al borde derecho
          - el borde del pasto (y = 16.19% del ancho del lienzo) queda al 80% del alto,
            o más arriba si el hero es bajo, para que no lo tape el degradado inferior.
          La capa externa mide lo mismo que el hero: sus unidades cqw/cqh son las del hero.
          Va aparte y no en <main> porque container-type fijaría ahí el navbar. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden" style={{ containerType: "size" }}>
        <div
          className="absolute [--cx:50cqw] desk:[--cx:53cqw]"
          style={
            {
              "--w": "max(min(104.19cqw, 168cqh), 142.73cqh)",
              width: "var(--w)",
              aspectRatio: "5709 / 1978",
              left: "max(var(--cx) - 0.2169 * var(--w), 100cqw - var(--w))",
              top: "calc(min(80cqh, 100cqh - 12rem) - 0.1619 * var(--w))",
            } as React.CSSProperties
          }
        >
          <div className="bee absolute inset-0">
            <Image alt="" src="/assets/hero-sheep.webp" fill priority sizes="(max-width: 1023px) 210vw, 105vw" className="object-contain" />
          </div>
          <div className="shape absolute inset-0">
            <Image alt="" src="/assets/hero-grass.webp" fill priority sizes="(max-width: 1023px) 210vw, 105vw" className="object-contain" />
          </div>
        </div>
      </div>
    </main>
    {/* ── Quiénes somos (responde a la pregunta del hero) ──────────── */}
    <AboutIntro />
    {/* ── Segunda sección ───────────────────────────────────────────── */}
    <div data-nav-theme="dark">
      <SecondSection />
    </div>
    {/* ──── Flecha decorativa ───────────────────────────────────────── */}
      <ArrowDecorative />
      {/* ── Tercera sección ──────────────────────────────────────────── */}
      <div id="templo" data-nav-theme="light">
        <ThirdSection />
      </div>
      {/* ──── Cuarta sección ───────────────────────────────────────── */}
      <FifthSection />
      {/* ─── Quinta sección ───────────────────────────────────────── */}
      <div id="ministerios" data-nav-theme="dark">
        <FourthSection />
      </div>
      <Footer />
    </>
  );
}
