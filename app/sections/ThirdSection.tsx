"use client";

import Image from "next/image";
import { useEffect } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lenisRef } from "../lib/lenis";

import { DESKTOP_QUERY } from "../lib/media";
gsap.registerPlugin(SplitText, ScrollTrigger);

const ParallexPhoto = () => {
  // SCROLL & ANIMACIONES GSAP
  useEffect(() => {
    // (El scroll suave lo maneja el Lenis único de page.tsx)

    // Creamos un contexto limpio de GSAP
    const ctx = gsap.context(() => {
      // SplitText dentro de ctx para que .revert() lo limpie automáticamente
      const heroCopySplit = SplitText.create(".hero-copy .h3-parallex", {
        type: "words",
        wordsClass: "word",
      });

      const titleHeroSplit = SplitText.create(".hero-header .h1-parallex", {
        type: "words",
        wordsClass: "word",
      });

      const totalWordsForTitle = titleHeroSplit.words.length;
      const totalWords = heroCopySplit.words.length;

      // Acercamiento lento y continuo de la foto, una vez agrandada
      const startKenBurns = () =>
        gsap.fromTo(
          ".hero-img img",
          { scale: 1 },
          { scale: 1.08, duration: 18, ease: "sine.inOut", yoyo: true, repeat: -1 },
        );

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: DESKTOP_QUERY,
          isMobile: `not all and ${DESKTOP_QUERY}`,
        },
        (context) => {
          const { isDesktop } = context.conditions as { isDesktop: boolean };

          // ── DESKTOP ────────────────────────────────────────────────────────
          if (isDesktop) {
            const finalImgW = window.innerWidth * 0.8;
            // un poco más baja y corrida hacia abajo: deja aire para la punta
            // decorativa (ArrowDecorative) que baja desde la sección de arriba
            const finalImgH = window.innerHeight * 0.76;
            const imgOffsetY = 45;
            const initialH1Scale = 0.92; // el título entra con un leve zoom

            const copyStart = { x: 50, y: 40 };
            const copyEnd = { x: 0, y: 0 };

            gsap.set(".hero-img", {
              xPercent: -50,
              yPercent: -50,
              y: imgOffsetY,
              width: 400,
              height: 400,
              borderRadius: 0,
            });

            // el título vive abajo a la izquierda (junto al texto) y crece desde ahí
            gsap.set(".hero-header", {
              transformOrigin: "left bottom",
              scale: initialH1Scale,
              opacity: 0,
            });

            gsap.set(".hero-copy", {
              x: copyStart.x,
              y: copyStart.y,
              opacity: 0,
            });
            gsap.set(".hero-copy .h3-parallex", { opacity: 1 });

            heroCopySplit.words.forEach((w) => gsap.set(w, { opacity: 0 }));
            titleHeroSplit.words.forEach((w) => gsap.set(w, { opacity: 0 }));

            const setImgW = gsap.quickSetter(".hero-img", "width", "px");
            const setImgH = gsap.quickSetter(".hero-img", "height", "px");
            const setImgR = gsap.quickSetter(".hero-img", "borderRadius", "px");
            const setH1ContainerOp = gsap.quickSetter(
              ".hero-header",
              "opacity",
            );
            const setH1Scale = gsap.quickSetter(".hero-header", "scale");
            const setCopyX = gsap.quickSetter(".hero-copy", "x", "px");
            const setCopyY = gsap.quickSetter(".hero-copy", "y", "px");
            const setCopyOp = gsap.quickSetter(".hero-copy", "opacity");
            const setShadeOp = gsap.quickSetter(".hero-img-shade", "opacity");
            const setFrameOp = gsap.quickSetter(".hero-img-frame", "opacity");
            const setIntroOp = gsap.quickSetter(".parallex-intro", "opacity");
            const setIntroX = gsap.quickSetter(".parallex-intro", "x", "px");
            const setIntroROp = gsap.quickSetter(".parallex-intro-r", "opacity");
            const setIntroRX = gsap.quickSetter(".parallex-intro-r", "x", "px");

            gsap.set(".hero-img-shade", { opacity: 0 });
            let finished = false;

            // Al terminar, se quita el pin: así al volver a subir no hay
            // un tramo de scroll "pegado". Compensamos la altura que desaparece
            // para que la página no salte.
            const unpin = (self: ScrollTrigger) => {
              const removed = self.end - self.start;
              self.kill();
              const y = window.scrollY - removed;
              if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true });
              else window.scrollTo(0, y);
              ScrollTrigger.refresh();
            };

            ScrollTrigger.create({
              trigger: ".hero-parallex",
              start: "top top",
              onLeave: (self) => unpin(self),
              end: `+=${window.innerHeight * 1.5}`,
              pin: true,
              scrub: true,
              pinSpacing: true,
              invalidateOnRefresh: true, // Evita reseteos en resize/scroll back
              onUpdate: ({ progress }) => {
                // Una vez agrandada, queda así: al volver hacia arriba no se achica
                if (finished) return;
                if (progress >= 0.9) {
                  finished = true;
                  startKenBurns();
                }
                const p = finished ? 1 : progress;

                // Intro: se desvanece y se corre a la izquierda al empezar
                const introP = Math.max(0, Math.min(p / 0.2, 1));
                setIntroOp(1 - introP);
                setIntroX(-60 * introP);
                setIntroROp(1 - introP);
                setIntroRX(60 * introP);

                const copyP = Math.max(0, Math.min((p - 0.62) / 0.28, 1));
                setCopyX(gsap.utils.interpolate(copyStart.x, copyEnd.x, copyP));
                setCopyY(gsap.utils.interpolate(copyStart.y, copyEnd.y, copyP));
                setCopyOp(copyP);

                const wordP = Math.max(0, Math.min((p - 0.62) / 0.28, 1));
                heroCopySplit.words.forEach((word, i) => {
                  const wOpacity = Math.max(
                    0,
                    Math.min((wordP - i / totalWords) / (1 / totalWords), 1),
                  );
                  gsap.set(word, { opacity: wOpacity });
                });

                const h1P = Math.max(0, Math.min((p - 0.45) / 0.22, 1));
                setH1ContainerOp(h1P);
                setShadeOp(h1P);
                setFrameOp(h1P);

                titleHeroSplit.words.forEach((word, i) => {
                  const wOpacity = Math.max(
                    0,
                    Math.min(
                      (h1P - i / totalWordsForTitle) / (1 / totalWordsForTitle),
                      1,
                    ),
                  );
                  gsap.set(word, { opacity: wOpacity });
                });

                const imgP = Math.max(0, Math.min((p - 0.1) / 0.4, 1));
                setImgW(gsap.utils.interpolate(400, finalImgW, imgP));
                setImgH(gsap.utils.interpolate(400, finalImgH, imgP));
                setImgR(gsap.utils.interpolate(0, 10, imgP));
                setH1Scale(gsap.utils.interpolate(initialH1Scale, 1, h1P));
              },
            });
          }

          // MOBILE: sin animaciones (la versión móvil es estática, ver JSX)
        },
      );
    });

    // CLEANUP GENERAL
    return () => {
      gsap.killTweensOf(".hero-img img");
      ctx.revert(); // Revierte automáticament SplitText, MatchMedia y ScrollTriggers sin dejar basura
    };
  }, []);

  return (
    <main
      className="relative w-full bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/w-bg.webp')" }}
    >
      {/* Desktop Section */}
      <section className="hero-parallex section-parallex hidden desk:block">
        {/* Encabezado que se ve antes de que la foto crezca */}
        <div
          className="parallex-intro pointer-events-none absolute inset-y-0 left-0 z-1
          right-[calc(50%+200px+3.5rem)] hidden lg:flex flex-col justify-center items-end text-right"
        >
          <p className="font-pinyon text-4xl xl:text-5xl text-red-800/90 leading-none">
            Nuestro templo
          </p>
          <h2 className="font-luxury text-xl xl:text-3xl text-[#3b2f25] mt-3 leading-snug">
            Un lugar para crecer, servir
            <br />y vivir en comunión
          </h2>
          <span className="mt-6 block h-px w-16 bg-linear-to-r from-transparent to-[#3b2f25]/60" />
        </div>

        {/* Espejo a la derecha para equilibrar */}
        <div
          className="parallex-intro-r pointer-events-none absolute inset-y-0 right-0 z-1
          left-[calc(50%+200px+3.5rem)] hidden lg:flex flex-col justify-center items-start text-left"
        >
          <p className="font-pinyon text-4xl xl:text-5xl text-red-800/90 leading-none">
            Te esperamos
          </p>
          <p className="font-luxury text-xl xl:text-3xl text-[#3b2f25] mt-3 leading-snug">
            Iglesia misión evangélica
            <br />
            pentecostal
          </p>
          <p className="mt-2 text-[11px] tracking-[0.3em] uppercase text-[#3b2f25]/60">
            El Bosque · Santiago de Chile
          </p>
          <span className="mt-6 block h-px w-16 bg-linear-to-l from-transparent to-[#3b2f25]/60" />
        </div>

        <div className="hero-img">
          <Image
            src="/assets/img/1.webp"
            alt="Templo Imep Central"
            fill
            className="object-cover rounded-2xl"
          />
          {/* Degradado para que el texto se lea sobre cualquier foto */}
          <div className="hero-img-shade" />
          {/* Marco dorado fino (aparece junto con el título) */}
          <div
            aria-hidden
            className="hero-img-frame pointer-events-none absolute inset-3 z-1 rounded-lg border border-[#e8c9a0]/40"
            style={{ opacity: 0 }}
          />

          {/* Título + texto, abajo a la izquierda (estilo portada).
              Estilos inline: pisan las reglas antiguas de globals.css */}
          <div className="absolute bottom-10 left-10 right-10 z-2 flex flex-col items-start xl:bottom-14 xl:left-14">
            <div
              className="hero-header"
              style={{ position: "relative", top: "auto", left: "auto", padding: 0, width: "auto", display: "block" }}
            >
              <p
                className="font-pinyon leading-none text-[#e8c9a0]"
                style={{ fontSize: "clamp(1.75rem, 2.6vw, 2.75rem)", textShadow: "0 2px 18px rgba(0,0,0,0.55)" }}
              >
                Bienvenidos al
              </p>
              <h2
                className="h1-parallex font-luxury"
                style={{ fontSize: "clamp(2.25rem, 4.2vw, 4.25rem)", letterSpacing: "0.1em", marginTop: "0.4rem", textAlign: "left" }}
              >
                Templo Imep Central
              </h2>
              <span className="mt-5 block h-px w-28 bg-linear-to-r from-[#e8c9a0] to-transparent" />
            </div>
            <div
              className="hero-copy"
              style={{ position: "relative", top: "auto", bottom: "auto", left: "auto", padding: 0, width: "auto", marginTop: "1.5rem", justifyContent: "flex-start" }}
            >
              <p className="h3-parallex font-luxury">
                Iglesia misión evangélica pentecostal, fundada con la visión de
                ser un templo de adoración, enseñanza y comunión para la gloria
                de Dios.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Section: estática, sin animaciones */}
      <section className="relative mx-auto max-w-3xl px-5 py-16 md:px-10 md:py-24 desk:hidden">
        <p className="font-pinyon text-4xl md:text-5xl leading-none text-red-800/90">Bienvenidos al</p>
        <h2 className="font-luxury mt-2 text-2xl md:text-4xl uppercase tracking-[0.14em] text-[#3b2f25]">
          Templo Imep Central
        </h2>
        <span className="mt-4 block h-px w-20 bg-linear-to-r from-[#3b2f25]/60 to-transparent" />

        <div className="relative mt-8 aspect-4/5 md:aspect-4/3 w-full overflow-hidden rounded-2xl shadow-[0_25px_50px_-20px_rgba(59,47,37,0.6)]">
          <Image
            src="/assets/img/1.webp"
            alt="Templo Imep Central"
            fill
            sizes="(max-width: 1023px) 100vw, 1px"
            className="object-cover"
            style={{ objectPosition: "48% 40%" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#e8c9a0]/60"
          />
        </div>

        <p className="font-luxury mt-7 border-l border-[#3b2f25]/40 pl-4 text-base md:text-lg leading-relaxed text-[#3b2f25]/85">
          Iglesia misión evangélica pentecostal, fundada con la visión de ser
          un templo de adoración, enseñanza y comunión para la gloria de Dios.
        </p>
        <p className="mt-4 pl-4 text-[10px] tracking-[0.3em] uppercase text-[#3b2f25]/60">
          El Bosque · Santiago de Chile
        </p>
      </section>
    </main>
  );
};

export default ParallexPhoto;
