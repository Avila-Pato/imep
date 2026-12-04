"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import MobileMenu, { currentSection } from "./MobileMenu";
import { NAV_ITEMS, type NavId } from "../data/nav";

gsap.registerPlugin(useGSAP);

const Navbar = () => {
  const navRef = useRef<HTMLElement>(null);
  // Una barra por link: se llena mientras recorres esa sección
  const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  // sección marcada en el menú móvil (se calcula al abrirlo)
  const [menuSection, setMenuSection] = useState("inicio");
  const [scrolled, setScrolled] = useState(false);
  // Al bajar la cápsula se compacta (no desaparece); al subir vuelve a su tamaño
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState<NavId>("inicio");
  // Tema según el fondo de la sección que está debajo del navbar
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  // Cápsula al hacer scroll + compactar al bajar / expandir al subir
  useEffect(() => {
    let lastY = window.scrollY;

    // Busca la sección con data-nav-theme que está justo bajo la cápsula
    const detectTheme = () => {
      const els = document.elementsFromPoint(window.innerWidth / 2, 40);
      for (const el of els) {
        if (navRef.current?.contains(el)) continue;
        const sec = el.closest<HTMLElement>("[data-nav-theme]");
        if (sec) {
          setTheme(sec.dataset.navTheme === "light" ? "light" : "dark");
          return;
        }
      }
    };

    const handleScroll = () => {
      const y = window.scrollY;
      // Progreso por sección (directo al DOM, sin re-render). Cada link va
      // desde el inicio de su sección hasta el inicio de la siguiente; el
      // último, hasta el final de la página.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const starts = NAV_ITEMS.map(({ id }) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + y : 0;
      });
      NAV_ITEMS.forEach((_, i) => {
        const bar = progressRefs.current[i];
        if (!bar) return;
        const start = i === 0 ? 0 : Math.min(starts[i], max);
        const end = i === NAV_ITEMS.length - 1 ? max : Math.min(starts[i + 1], max);
        const p = end > start ? (y - start) / (end - start) : y >= end ? 1 : 0;
        bar.style.transform = `scaleX(${Math.max(0, Math.min(p, 1))})`;
      });
      setScrolled(y > 50);
      detectTheme();
      if (Math.abs(y - lastY) > 6) {
        // solo en escritorio: en el celular la barra no cambia de tamaño
        setCompact(window.innerWidth >= 768 && y > lastY && y > 300);
        lastY = y;
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sección activa
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id as NavId);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Entrada escalonada
  useGSAP(
    () => {
      if (!window.matchMedia("(min-width: 768px)").matches) return;
      gsap.from(".nav-anim", {
        y: -24,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.08,
        delay: 0.4,
      });
    },
    { scope: navRef },
  );

  const isCompact = compact && !menuOpen;
  // con el menú móvil abierto la cápsula va siempre oscura
  const light = scrolled && theme === "light" && !menuOpen;
  const dark = scrolled && (theme === "dark" || menuOpen);

  return (
    <>
      <nav
        ref={navRef}
        className="fixed top-0 left-0 w-full z-50 md:px-6"
      >
        <div
          className={`relative mx-auto flex items-center justify-between
          transition-all duration-500 ease-out
          ${scrolled
            ? `md:rounded-full backdrop-blur-md md:shadow-lg ${isCompact ? "max-w-3xl md:mt-2 px-4 md:px-5 py-2 md:py-0.5" : "md:max-w-5xl md:mt-3 px-4 md:px-6 py-2 md:py-1.5"}`
            : "max-w-full mt-0 rounded-none px-4 py-3 md:py-2 bg-transparent border border-transparent"}
          ${/* celular: barra completa y sólida pegada arriba; escritorio: cápsula de vidrio */ ""}
          ${light ? "bg-[#FFFAF0]/95 md:bg-[#FFFAF0]/80 md:shadow-black/10 border-b border-neutral-900/10 md:border md:border-white/60" : ""}
          ${dark ? "bg-[#0c0a08]/95 md:bg-[#0c0a08]/60 md:shadow-black/40 border-b border-[#e8c9a0]/15 md:border" : ""}`}
        >
          <a
            href="#inicio"
            className={`nav-anim flex items-center gap-2 transition-colors duration-300 ${light ? "text-neutral-900" : "text-white"}`}
          >
            <Image
              alt="IMEP logo"
              width={100}
              height={100}
              src="/logo3.png"
              className={`transition-all duration-500 ${!scrolled ? "w-9 h-9 md:w-12.5 md:h-12.5" : isCompact ? "w-7 h-7 md:w-8 md:h-8" : "w-8 h-8 md:w-10 md:h-10"}`}
            />
            <span className={`font-luxury tracking-wide uppercase leading-none transition-all duration-500 ${isCompact ? "text-lg md:text-xl" : "text-lg md:text-3xl"}`}>
              IMEP
            </span>
          </a>

          {/* Links desktop */}
          <ul className={`hidden md:flex items-center transition-all duration-500 ${isCompact ? "gap-6 lg:gap-7" : "gap-8 lg:gap-10"}`}>
            {NAV_ITEMS.map((item, i) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} className="nav-anim">
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`group relative inline-block py-1 font-luxury tracking-[0.2em] uppercase
                    transition-all duration-300
                    ${isCompact ? "text-sm lg:text-base" : "text-base lg:text-lg"}
                    ${light
                      ? isActive ? "text-red-700" : "text-neutral-700 hover:text-red-700"
                      : dark
                        ? isActive ? "text-[#e8c9a0]" : "text-stone-300 hover:text-[#e8c9a0]"
                        : "text-stone-200 hover:text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.6)]"
                    }`}
                  >
                    {item.title}
                    {/* Pista + progreso de la sección */}
                    <span
                      className={`absolute left-0 -bottom-0.5 h-px w-full overflow-hidden transition-colors duration-300
                      ${scrolled ? (light ? "bg-neutral-900/10" : "bg-white/15") : "bg-transparent"}`}
                    >
                      <span
                        ref={(el) => {
                          progressRefs.current[i] = el;
                        }}
                        className="block h-full w-full origin-left bg-current"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            {/* Hamburguesa / X móvil */}
            {/* dos líneas que se cruzan en ✕ al abrir */}
            <button
              className={`nav-anim flex h-10 items-center gap-2.5 rounded-full border pl-4 pr-3 transition-colors md:hidden ${
                light ? "border-neutral-900/20 text-neutral-900" : "border-[#e8c9a0]/40 text-[#e8c9a0]"
              } ${!scrolled && !menuOpen ? "bg-black/25 backdrop-blur-sm" : ""}`}
              onClick={() => {
                if (!menuOpen) setMenuSection(currentSection());
                setMenuOpen((v) => !v);
              }}
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
            >
              <span className="text-[11px] font-medium tracking-[0.25em] uppercase">
                {menuOpen ? "Cerrar" : "Menú"}
              </span>
              <span className="relative flex h-4 w-4 items-center justify-center">
              <span
                className={`absolute h-px w-4 bg-current transition-transform duration-300 ${
                  menuOpen ? "rotate-45" : "-translate-y-1"
                }`}
              />
              <span
                className={`absolute h-px w-4 bg-current transition-transform duration-300 ${
                  menuOpen ? "-rotate-45" : "translate-y-1"
                }`}
              />
              </span>
            </button>
          </div>
        </div>
      </nav>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} active={menuSection} />
    </>
  );
};

export default Navbar;
