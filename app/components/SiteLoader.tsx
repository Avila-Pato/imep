"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { markSiteReady } from "../lib/siteReady";

const MIN_MS = 4800; // tiempo mínimo pintando: que la entrada se note
const MAX_MS = 11000; // si algo tarda demasiado, se abre igual

/** Se muestra solo en la primera visita; luego se recuerda en el navegador. */
export const INTRO_KEY = "imep-intro-seen";

const NAME = "Imep Central";

type Pt = { x: number; y: number };

/**
 * Onda en diagonal, de la esquina inferior izquierda a la superior derecha.
 * Ondula en perpendicular a la diagonal, más fuerte hacia los extremos y nula
 * en las esquinas y en el centro (donde la tapa el arco).
 */
const wavePoints = (W: number, H: number): Pt[] => {
  const L = Math.hypot(W, H);
  const nx = H / L; // normal a la diagonal (hacia abajo a la derecha)
  const ny = W / L;
  const amp = Math.min(W, H) * 0.05;
  return Array.from({ length: 181 }, (_, i) => {
    const t = i / 180;
    const off = Math.sin(t * Math.PI * 4) * amp * Math.sin(Math.PI * t);
    return { x: t * W + nx * off, y: H - t * H + ny * off };
  });
};

const toPath = (pts: Pt[]) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

const toPolygon = (pts: Pt[], corners: Pt[]) =>
  `polygon(${[...pts, ...corners].map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`;

// Arco de vitral (mismo perfil que los arcos de la galería)
const ARCH_OUTER = "M6 314 L6 106 A100 100 0 0 1 206 106 L206 314 Z";
const ARCH_INNER = "M18 302 L18 110 A88 88 0 0 1 194 110 L194 302 Z";

/**
 * Pantalla de carga (solo la primera visita).
 * 1. Una onda dorada se pinta en diagonal de esquina a esquina y entra por
 *    detrás de un arco de vitral que se dibuja al centro.
 * 2. Dentro del arco aparece el logo, el nombre letra a letra y un contador.
 * 3. Al completarse, el arco se disuelve y la pantalla se parte en dos por la
 *    onda: las mitades se separan y abren el hero.
 * En visitas siguientes un script en <head> marca html.intro-seen y el CSS la
 * oculta antes de pintar (sin parpadeo). Para verla de nuevo: ?intro
 */
const SiteLoader = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const top = topRef.current;
    const bottom = bottomRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    const glow = glowRef.current;
    const tip = tipRef.current;
    const arch = archRef.current;
    const count = countRef.current;
    if (!root || !top || !bottom || !svg || !path || !glow || !tip || !arch || !count) return;

    const html = document.documentElement;

    // Visita repetida: sin pantalla de carga, el hero entra de inmediato
    if (html.classList.contains("intro-seen")) {
      root.style.display = "none";
      markSiteReady();
      return;
    }

    // Reserva siempre el espacio de la barra de scroll: al bloquear el scroll el
    // ancho no cambia, y las secciones fijadas (GSAP pin) no quedan más anchas
    html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";

    const q = gsap.utils.selector(arch);
    const progress = { p: 0 };
    let length = 1;
    let W = 0;
    let H = 0;

    const render = () => {
      const offset = String(length * (1 - progress.p));
      path.style.strokeDashoffset = offset;
      glow.style.strokeDashoffset = offset;
      const pt = path.getPointAtLength(length * progress.p);
      tip.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      count.textContent = String(Math.round(progress.p * 100)).padStart(3, "0");
    };

    // Geometría según el tamaño de la pantalla (y al cambiarlo)
    const layout = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      const pts = wavePoints(W, H);
      const d = toPath(pts);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      path.setAttribute("d", d);
      glow.setAttribute("d", d);
      length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      glow.style.strokeDasharray = String(length);
      // mitad superior izquierda y mitad inferior derecha, cortadas por la onda
      top.style.clipPath = toPolygon(pts, [{ x: 0, y: 0 }]);
      bottom.style.clipPath = toPolygon(pts, [{ x: W, y: H }]);
      render();
    };
    layout();
    // ya están las mitades: el fondo del contenedor (que cubría antes del JS) sobra
    root.style.background = "transparent";
    window.addEventListener("resize", layout);

    // ── Entrada: el arco se dibuja y se llena ─────────────────────────────
    const intro = gsap
      .timeline({ defaults: { ease: "sine.inOut" } })
      .fromTo(q(".arch-glow"), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 2.4 }, 0)
      .fromTo(q(".arch-fill"), { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0.1)
      .fromTo(q(".arch-line"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, stagger: 0.35 }, 0.2)
      .fromTo(q(".arch-logo"), { opacity: 0, y: 10, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: "power2.out" }, 1.1)
      .fromTo(q(".arch-letter"), { opacity: 0, y: 6, filter: "blur(4px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, stagger: 0.07, ease: "power2.out" }, 1.6)
      .fromTo(q(".arch-rule"), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power2.inOut" }, 2.2)
      .fromTo(q(".arch-count"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.4);

    // Halo que respira mientras carga
    const breathe = gsap.to(q(".arch-glow"), {
      opacity: 0.55,
      duration: 1.6,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      delay: 2.4,
    });

    // La onda se pinta sola hasta ~85%, con ritmo parejo
    const crawl = gsap.to(progress, {
      p: 0.85,
      duration: 4.4,
      delay: 0.4,
      ease: "sine.inOut",
      onUpdate: render,
    });

    let finished = false;
    let cancelled = false; // el efecto se desmontó (p. ej. doble montaje en desarrollo)
    let waitTimer = 0;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      crawl.kill();
      breathe.kill();
      intro.progress(1);
      window.removeEventListener("resize", layout);
      try {
        localStorage.setItem(INTRO_KEY, "1");
      } catch {}
      gsap
        .timeline()
        // completa la onda hasta la esquina (contador a 100)
        .to(progress, { p: 1, duration: 1.3, ease: "sine.inOut", onUpdate: render })
        // destello del arco al completar
        .to(q(".arch-glow"), { opacity: 1, scale: 1.15, duration: 0.6, ease: "sine.out" }, "-=0.3")
        .to(tip, { opacity: 0, duration: 0.5, ease: "sine.out" }, "<")
        // el arco se disuelve hacia arriba, dejando la onda completa
        .to(q(".arch-content"), { opacity: 0, y: -12, duration: 0.6, ease: "sine.in" }, "+=0.15")
        .to(arch, { opacity: 0, scale: 1.06, duration: 0.8, ease: "power2.in" }, "<0.15")
        .add(() => {
          html.style.overflow = "";
          // fuentes e imágenes ya cargaron: recalcular medidas de las animaciones con scroll
          ScrollTrigger.refresh();
          markSiteReady();
        })
        // las dos mitades se separan en perpendicular a la diagonal y abren el hero
        .to(top, { x: -W * 0.8, y: -H * 0.8, duration: 2, ease: "power3.inOut" })
        .to(bottom, { x: W * 0.8, y: H * 0.8, duration: 2, ease: "power3.inOut" }, "<")
        .to(svg, { opacity: 0, duration: 0.7, ease: "sine.out" }, "<0.2")
        .add(() => gsap.set(root, { display: "none" }));
    };

    // Espera: fuentes + todas las imágenes (evento load) + tiempo mínimo
    const start = performance.now();
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    Promise.all([loaded, document.fonts?.ready ?? Promise.resolve()]).then(() => {
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      if (!cancelled) waitTimer = window.setTimeout(finish, wait);
    });
    const failSafe = window.setTimeout(finish, MAX_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(failSafe);
      window.clearTimeout(waitTimer);
      window.removeEventListener("resize", layout);
      crawl.kill();
      breathe.kill();
      intro.kill();
      html.style.overflow = "";
    };
  }, []);

  // Mitad de pantalla: piedra oscura (igual que el menú)
  const half =
    "absolute inset-0 bg-[#0c0a08] bg-[url('/assets/stone-wall.webp')] bg-cover bg-center will-change-transform";

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Cargando"
      className="site-loader fixed inset-0 z-100 overflow-hidden"
      // cubre la página antes de que cargue el JS; luego lo reemplazan las mitades
      style={{ background: "#0c0a08" }}
    >
      <div ref={bottomRef} className={half}>
        <div aria-hidden className="absolute inset-0 bg-black/85" />
      </div>
      <div ref={topRef} className={half}>
        <div aria-hidden className="absolute inset-0 bg-black/85" />
      </div>

      {/* Onda dorada de esquina a esquina */}
      <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id="loader-wave" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#e8c9a0" stopOpacity="0.35" />
            <stop offset="0.5" stopColor="#e8c9a0" stopOpacity="0.9" />
            <stop offset="1" stopColor="#f3dcb8" />
          </linearGradient>
          <filter id="loader-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {/* halo ancho y difuso */}
        <path
          ref={glowRef}
          fill="none"
          stroke="#e8c9a0"
          strokeOpacity="0.35"
          strokeWidth="10"
          strokeLinecap="round"
          filter="url(#loader-blur)"
          style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
        />
        {/* trazo dorado */}
        <path
          ref={pathRef}
          fill="none"
          stroke="url(#loader-wave)"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
        />
        {/* punta brillante */}
        <g ref={tipRef} transform="translate(-50 -50)">
          <circle r="10" fill="#e8c9a0" opacity="0.55" filter="url(#loader-blur)" />
          <circle r="3" fill="#f3dcb8" />
        </g>
      </svg>

      {/* Arco de vitral al centro: la onda pasa por detrás */}
      <div
        ref={archRef}
        className="absolute left-1/2 top-1/2 w-[min(52vw,230px)] -translate-x-1/2 -translate-y-1/2 md:w-[250px]"
        style={{ aspectRatio: "212 / 320" }}
      >
        {/* luz cálida detrás del arco */}
        <div
          aria-hidden
          className="arch-glow absolute -inset-[45%] rounded-full opacity-0"
          style={{ background: "radial-gradient(closest-side, rgba(232,201,160,0.22), rgba(232,201,160,0.06) 55%, transparent)" }}
        />
        <svg aria-hidden viewBox="0 0 212 320" className="absolute inset-0 h-full w-full overflow-visible">
          <path className="arch-fill" d={ARCH_OUTER} fill="#0c0a08" fillOpacity="0.96" style={{ opacity: 0 }} />
          <path
            className="arch-line"
            d={ARCH_OUTER}
            fill="none"
            stroke="#e8c9a0"
            strokeOpacity="0.85"
            strokeWidth="1.4"
            pathLength={1}
            style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
          />
          <path
            className="arch-line"
            d={ARCH_INNER}
            fill="none"
            stroke="#e8c9a0"
            strokeOpacity="0.35"
            strokeWidth="1"
            pathLength={1}
            style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
          />
        </svg>

        <div className="arch-content absolute inset-0 flex flex-col items-center justify-center px-6 pt-8">
          <Image
            src="/logo3.png"
            alt=""
            width={100}
            height={100}
            priority
            className="arch-logo h-14 w-14 opacity-0 md:h-16 md:w-16"
          />
          <p className="font-luxury mt-5 flex text-[11px] uppercase tracking-[0.4em] text-[#e8c9a0] md:text-xs">
            {NAME.split("").map((c, i) => (
              <span key={i} className="arch-letter inline-block opacity-0">
                {c === " " ? " " : c}
              </span>
            ))}
          </p>
          <span className="arch-rule mt-5 block h-px w-16 origin-center scale-x-0 bg-linear-to-r from-transparent via-[#e8c9a0]/70 to-transparent" />
          <span className="arch-count font-luxury mt-4 text-[10px] tabular-nums tracking-[0.35em] text-stone-300/60 opacity-0">
            <span ref={countRef}>000</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default SiteLoader;
