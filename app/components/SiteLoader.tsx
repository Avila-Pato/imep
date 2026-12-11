"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { markSiteReady } from "../lib/siteReady";

const MIN_MS = 3600; // tiempo mínimo agrietando: que la entrada se note
const MAX_MS = 11000; // si algo tarda demasiado, se abre igual

/** Se muestra solo en la primera visita; luego se recuerda en el navegador. */
export const INTRO_KEY = "imep-intro-seen";

const NAME = "Imep Central";
const SVG_NS = "http://www.w3.org/2000/svg";

type Pt = { x: number; y: number };
type Branch = { t: number; els: SVGPathElement[] };

/** Azar con semilla: la grieta tiene siempre la misma forma (no cambia al redimensionar). */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Grieta principal en diagonal, de la esquina inferior izquierda a la superior
 * derecha. Desplazamiento de punto medio: quiebres grandes y, dentro de ellos,
 * otros cada vez más pequeños, como una fractura real en la piedra.
 */
const crackPoints = (W: number, H: number): Pt[] => {
  const rnd = seeded(7);
  const L = Math.hypot(W, H);
  const nx = H / L; // normal a la diagonal
  const ny = W / L;
  const N = 256;
  const off = new Array<number>(N + 1).fill(0);
  let amp = 0.1;
  for (let step = N; step > 1; step /= 2) {
    for (let i = step / 2; i < N; i += step) {
      off[i] = (off[i - step / 2] + off[i + step / 2]) / 2 + (rnd() - 0.5) * amp;
    }
    amp *= 0.62;
  }
  return off.map((o, i) => {
    const t = i / N;
    const d = o * L * Math.sin(Math.PI * t) ** 0.4; // las esquinas quedan fijas
    return { x: t * W + nx * d, y: H - t * H + ny * d };
  });
};

/** Grietas secundarias que salen de la principal hacia los lados. */
const branchLines = (pts: Pt[], W: number, H: number) => {
  const rnd = seeded(23);
  const size = Math.min(W, H);
  const out: { t: number; d: string; w: number }[] = [];
  const jag = (from: Pt, angle: number, len: number, segs: number) => {
    const line = [from];
    let a = angle;
    let p = from;
    for (let s = 0; s < segs; s++) {
      a += (rnd() - 0.5) * 0.9;
      const l = (len / segs) * (0.6 + rnd() * 0.8);
      p = { x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l };
      line.push(p);
    }
    return line;
  };
  const n = pts.length - 1;
  for (let k = 0; k < 11; k++) {
    const t = 0.05 + (k / 11) * 0.9 + rnd() * 0.04;
    const i = Math.round(t * n);
    const a = pts[Math.max(0, i - 2)];
    const b = pts[Math.min(n, i + 2)];
    const dir = Math.atan2(b.y - a.y, b.x - a.x);
    const side = k % 2 ? 1 : -1;
    const main = jag(pts[i], dir + side * (0.5 + rnd() * 0.7), size * (0.06 + rnd() * 0.12), 6);
    out.push({ t, d: toPath(main), w: 1 });
    // a veces, una ramita más fina de la secundaria
    if (rnd() > 0.45) {
      const j = 2 + Math.floor(rnd() * 3);
      const sub = jag(main[j], dir - side * (0.3 + rnd() * 0.6), size * (0.03 + rnd() * 0.05), 4);
      out.push({ t: t + 0.03, d: toPath(sub), w: 0.6 });
    }
  }
  return out;
};

const toPath = (pts: Pt[]) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

const toPolygon = (pts: Pt[], corners: Pt[]) =>
  `polygon(${[...pts, ...corners].map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`;

// Arco de vitral (mismo perfil que los arcos de la galería)
const ARCH_OUTER = "M6 314 L6 106 A100 100 0 0 1 206 106 L206 314 Z";
const ARCH_INNER = "M18 302 L18 110 A88 88 0 0 1 194 110 L194 302 Z";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Pantalla de carga (solo la primera visita, solo escritorio).
 * 1. La pared de piedra se agrieta en diagonal de esquina a esquina; por la
 *    grieta se filtra luz dorada y salen grietas menores a los lados.
 * 2. Al centro se dibuja un arco de vitral con el logo, el nombre letra a
 *    letra y un contador.
 * 3. Al completarse, el arco se disuelve, la piedra tiembla, la luz se
 *    intensifica y las dos mitades se separan por la grieta abriendo el hero.
 * En visitas siguientes un script en <head> marca html.intro-seen y el CSS la
 * oculta antes de pintar (sin parpadeo). Para verla de nuevo: ?intro
 */
const SiteLoader = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const branchesRef = useRef<SVGGElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const top = topRef.current;
    const bottom = bottomRef.current;
    const svg = svgRef.current;
    const edge = edgeRef.current;
    const path = pathRef.current;
    const glow = glowRef.current;
    const branchesG = branchesRef.current;
    const tip = tipRef.current;
    const arch = archRef.current;
    const count = countRef.current;
    if (!root || !top || !bottom || !svg || !edge || !path || !glow || !branchesG || !tip || !arch || !count) return;

    const html = document.documentElement;

    // Visita repetida (o celular/tablet): sin pantalla de carga
    if (html.classList.contains("intro-seen")) {
      root.style.display = "none";
      markSiteReady();
      return;
    }

    // Reserva siempre el espacio de la barra de scroll: al bloquear el scroll el
    // ancho no cambia, y las secciones fijadas (GSAP pin) no quedan más anchas
    html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
    // ese espacio reservado (sin barra mientras carga) se pinta oscuro, no blanco
    html.style.backgroundColor = "#0c0a08";

    const q = gsap.utils.selector(arch);
    const progress = { p: 0 };
    let length = 1;
    let W = 0;
    let H = 0;
    let branches: Branch[] = [];

    const render = () => {
      const offset = String(length * (1 - progress.p));
      edge.style.strokeDashoffset = offset;
      path.style.strokeDashoffset = offset;
      glow.style.strokeDashoffset = offset;
      const pt = path.getPointAtLength(length * progress.p);
      tip.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      // cada grieta secundaria se abre rápido cuando la principal pasa por su origen
      for (const b of branches) {
        const o = String(1 - clamp01((progress.p - b.t) / 0.07));
        for (const el of b.els) el.style.strokeDashoffset = o;
      }
      count.textContent = String(Math.round(progress.p * 100)).padStart(3, "0");
    };

    const makePath = (d: string, stroke: string, width: number, opacity: number) => {
      const el = document.createElementNS(SVG_NS, "path");
      el.setAttribute("d", d);
      el.setAttribute("fill", "none");
      el.setAttribute("stroke", stroke);
      el.setAttribute("stroke-width", String(width));
      el.setAttribute("stroke-opacity", String(opacity));
      el.setAttribute("stroke-linejoin", "round");
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("pathLength", "1");
      el.style.strokeDasharray = "1";
      el.style.strokeDashoffset = "1";
      branchesG.appendChild(el);
      return el;
    };

    // Geometría según el tamaño de la pantalla (y al cambiarlo)
    const layout = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      const pts = crackPoints(W, H);
      const d = toPath(pts);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      for (const el of [edge, path, glow]) el.setAttribute("d", d);
      length = path.getTotalLength();
      for (const el of [edge, path, glow]) el.style.strokeDasharray = String(length);
      // grietas secundarias: borde oscuro + hilo de luz
      branchesG.replaceChildren();
      branches = branchLines(pts, W, H).map((b) => ({
        t: b.t,
        els: [makePath(b.d, "#000", 2.6 * b.w, 0.75), makePath(b.d, "#e8c9a0", 0.9 * b.w, 0.7)],
      }));
      // mitad superior izquierda y mitad inferior derecha, cortadas por la grieta
      top.style.clipPath = toPolygon(pts, [{ x: 0, y: 0 }]);
      bottom.style.clipPath = toPolygon(pts, [{ x: W, y: H }]);
      render();
    };
    layout();
    // El fondo oscuro del contenedor se mantiene hasta que las mitades se separan:
    // así no se asoma la página por la unión de las dos mitades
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
      .fromTo(q(".arch-count"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.4)
      .timeScale(1.35); // un poco más ágil

    // Halo que respira mientras carga
    const breathe = gsap.to(q(".arch-glow"), {
      opacity: 0.55,
      duration: 1.6,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      delay: 1.8,
    });

    // La grieta avanza sola hasta ~85%, a tirones (como piedra que cede):
    // el objetivo salta por pasos y la grieta lo alcanza con suavidad
    const goal = { p: 0 };
    const crawl = gsap.to(goal, { p: 0.85, duration: 3.3, delay: 0.3, ease: "steps(12)" });
    const follow = () => {
      progress.p += (goal.p - progress.p) * 0.12;
      render();
    };
    gsap.ticker.add(follow);

    let finished = false;
    let cancelled = false; // el efecto se desmontó (p. ej. doble montaje en desarrollo)
    let waitTimer = 0;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      crawl.kill();
      gsap.ticker.remove(follow);
      breathe.kill();
      intro.progress(1);
      window.removeEventListener("resize", layout);
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      gsap
        .timeline()
        // la grieta llega a la esquina (contador a 100)
        .to(progress, { p: 1, duration: 0.8, ease: "power2.inOut", onUpdate: render })
        // destello del arco al completar
        .to(q(".arch-glow"), { opacity: 1, scale: 1.15, duration: 0.6, ease: "sine.out" }, "-=0.3")
        .to(tip, { opacity: 0, duration: 0.4, ease: "sine.out" }, "<")
        // el arco se disuelve, dejando la grieta completa
        .to(q(".arch-content"), { opacity: 0, y: -12, duration: 0.6, ease: "sine.in" }, "+=0.15")
        .to(arch, { opacity: 0, scale: 1.06, duration: 0.8, ease: "power2.in" }, "<0.15")
        // la luz empuja desde adentro: se ensancha y brilla más
        .to(glow, { attr: { "stroke-width": 26 }, strokeOpacity: 0.9, duration: 0.7, ease: "power2.in" }, "-=0.2")
        .to(path, { attr: { "stroke-width": 3 }, duration: 0.7, ease: "power2.in" }, "<")
        // temblor breve de la piedra
        .to([top, bottom], {
          x: () => gsap.utils.random(-4, 4),
          y: () => gsap.utils.random(-3, 3),
          duration: 0.05,
          repeat: 7,
          yoyo: true,
          ease: "none",
          repeatRefresh: true,
        }, "<0.25")
        .set([top, bottom], { x: 0, y: 0 })
        .add(() => {
          html.style.overflow = "";
          html.style.backgroundColor = "";
          root.style.background = "transparent";
          // fuentes e imágenes ya cargaron: recalcular medidas de las animaciones con scroll
          ScrollTrigger.refresh();
          markSiteReady();
        })
        // las dos mitades se separan por la grieta, con un leve giro, y abren el hero
        .to(top, { x: -W * 0.8, y: -H * 0.8, rotate: -4, duration: 1.6, ease: "power3.inOut" })
        .to(bottom, { x: W * 0.8, y: H * 0.8, rotate: 4, duration: 1.6, ease: "power3.inOut" }, "<")
        .to(svg, { opacity: 0, duration: 0.5, ease: "sine.out" }, "<0.1")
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
      gsap.ticker.remove(follow);
      crawl.kill();
      breathe.kill();
      intro.kill();
      html.style.overflow = "";
      html.style.backgroundColor = "";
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
      // cubre la página antes de que cargue el JS y tapa la unión de las mitades
      style={{ background: "#0c0a08" }}
    >
      <div ref={bottomRef} className={half}>
        <div aria-hidden className="absolute inset-0 bg-black/85" />
      </div>
      <div ref={topRef} className={half}>
        <div aria-hidden className="absolute inset-0 bg-black/85" />
      </div>

      {/* Grieta de esquina a esquina, con luz dorada adentro */}
      <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id="loader-crack" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#e8c9a0" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#f3dcb8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff1d6" />
          </linearGradient>
          <filter id="loader-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {/* luz que se escapa por la grieta */}
        <path
          ref={glowRef}
          fill="none"
          stroke="#e8c9a0"
          strokeOpacity="0.4"
          strokeWidth="12"
          strokeLinejoin="round"
          filter="url(#loader-blur)"
          style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
        />
        {/* borde roto de la piedra */}
        <path
          ref={edgeRef}
          fill="none"
          stroke="#000"
          strokeOpacity="0.85"
          strokeWidth="5"
          strokeLinejoin="round"
          style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
        />
        {/* grietas secundarias (se crean en el efecto) */}
        <g ref={branchesRef} />
        {/* hilo de luz al fondo de la grieta */}
        <path
          ref={pathRef}
          fill="none"
          stroke="url(#loader-crack)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
        />
        {/* chispa en la punta de la grieta */}
        <g ref={tipRef} transform="translate(-50 -50)">
          <circle r="12" fill="#e8c9a0" opacity="0.5" filter="url(#loader-blur)" />
          <circle r="2.5" fill="#fff1d6" />
        </g>
      </svg>

      {/* Arco de vitral al centro: la grieta pasa por detrás */}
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
            src="/logo3.webp"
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
