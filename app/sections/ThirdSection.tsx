"use client";

import Image from "next/image";
import { useEffect } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lenisRef } from "../lib/lenis";

gsap.registerPlugin(SplitText, ScrollTrigger);

const ParallexPhoto = () => {
  // SCROLL & ANIMACIONES GSAP
  useEffect(() => {
    // (El scroll suave lo maneja el Lenis único de page.tsx)

    // Creamos un contexto limpio de GSAP
    const ctx = gsap.context(() => {
      // SplitText dentro de ctx para que .revert() lo limpie automáticamente
      const heroCopySplit = SplitText.create(".hero-copy h3", {
        type: "words",
        wordsClass: "word",
      });

      const titleHeroSplit = SplitText.create(".hero-header h1", {
        type: "words",
        wordsClass: "word",
      });

      const totalWordsForTitle = titleHeroSplit.words.length;
      const totalWords = heroCopySplit.words.length;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 769px)",
          isMobile: "(max-width: 768px)",
        },
        (context) => {
          const { isDesktop, isMobile } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
          };

          // ── DESKTOP ────────────────────────────────────────────────────────
          if (isDesktop) {
            const finalImgW = window.innerWidth * 0.8;
            const finalImgH = window.innerHeight * 0.8;
            const initialH1Scale = 0.92; // el título entra con un leve zoom

            const copyStart = { x: 50, y: 40 };
            const copyEnd = { x: 0, y: 0 };

            gsap.set(".hero-img", {
              xPercent: -50,
              yPercent: -50,
              width: 400,
              height: 400,
              borderRadius: 0,
            });

            gsap.set(".hero-header", {
              xPercent: -50,
              yPercent: -50,
              scale: initialH1Scale,
              opacity: 0,
            });

            gsap.set(".hero-copy", {
              x: copyStart.x,
              y: copyStart.y,
              opacity: 0,
            });
            gsap.set(".hero-copy h3", { opacity: 1 });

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
                if (progress >= 0.9) finished = true;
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

          // ── MOBILE ─────────────────────────────────────────────────────────
          if (isMobile) {
            // 1. Definimos un tamaño final solo UN POCO más grande que el inicial
            const finalImgW = 340; // En lugar de window.innerWidth * 0.95
            const finalImgH = 340; // En lugar de window.innerHeight * 0.6

            gsap.set(".hero-img", {
              xPercent: -50,
              yPercent: -10,
              width: 280,
              height: 280,
              borderRadius: 0,
            });
            gsap.set(".hero-header", { xPercent: -50, yPercent: -220, y: -50 });
            gsap.set(".hero-copy h3", {
              opacity: 1,
              xPercent: -60,
              yPercent: -250,
              y: -50,
            });

            const setImgW = gsap.quickSetter(".hero-img", "width", "px");
            const setImgH = gsap.quickSetter(".hero-img", "height", "px");
            // const setHdrOp = gsap.quickSetter(".hero-header", "opacity");

            ScrollTrigger.create({
              trigger: ".hero-parallex",
              start: "top 80%", // Empieza a agrandarse APENAS asoma la sección
              // end: "top 10%", // Termina de agrandarse ANTES de salir
              scrub: true, // Para que la escala siga suavemente al dedo,
              pin: false,
              pinSpacing: false,
              invalidateOnRefresh: false, // Evita reseteos en resize/scroll back
              onUpdate: (self) => {
                // 1. La imagen se agranda de INMEDIATO (de p = 0 a p = 0.8)
                const imgP = Math.max(0, Math.min(self.progress / 0.8, 1));
                // Una vez agrandada, queda así y deja de escuchar el scroll
                if (imgP >= 1) {
                  setImgW(finalImgW);
                  setImgH(finalImgH);
                  self.kill();
                  return;
                }
                setImgW(gsap.utils.interpolate(280, finalImgW, imgP));
                setImgH(gsap.utils.interpolate(280, finalImgH, imgP));
              },
            });
          }
        },
      );
    });

    // CLEANUP GENERAL
    return () => {
      ctx.revert(); // Revierte automáticament SplitText, MatchMedia y ScrollTriggers sin dejar basura
    };
  }, []);

  return (
    <main
      className="relative w-full bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/w-bg.jpg')" }}
    >
      {/* Desktop Section */}
      <section className="hero-parallex section-parallex hidden md:block">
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
            El Bosque · Santiago
          </p>
          <span className="mt-6 block h-px w-16 bg-linear-to-l from-transparent to-[#3b2f25]/60" />
        </div>

        <div className="hero-img">
          <Image
            src="/assets/img/1.jpg"
            alt="Templo Imep Central"
            fill
            className="object-cover rounded-2xl"
          />
          {/* Degradado para que el texto se lea sobre cualquier foto */}
          <div className="hero-img-shade" />
          <div className="hero-header">
            <h1 className="h1-parallex font-luxury">Templo Imep Central</h1>
          </div>
          <div className="hero-copy">
            <h3 className="h3-parallex font-luxury">
              Iglesia misión evangélica pentecostal, fundada con la visión de
              ser un templo de adoración, enseñanza y comunión para la gloria de
              Dios.
            </h3>
          </div>
        </div>
      </section>

      {/* Mobile Section */}
      <section className="hero-parallex section-parallex relative flex flex-col md:hidden">
        <div className="hero-header md:absolute transform -translate-y-1/2">
          <h1 className="h1-parallex font-luxury">Templo Imep Central</h1>
        </div>

        <div className="hero-copy md:absolute">
          <h3 className="h3-parallex font-luxury ">
            Iglesia misión evangélica pentecostal, fundada con la visión de ser
            un templo de adoración, enseñanza y comunión para la gloria de Dios.
          </h3>
        </div>

        <div className="hero-img relative w-full h-75 md:h-screen">
          <Image
            src="/assets/img/1.jpg"
            alt="Templo Imep Central"
            fill
            className="object-cover rounded-2xl"
          />
        </div>
      </section>

    </main>
  );
};

export default ParallexPhoto;
