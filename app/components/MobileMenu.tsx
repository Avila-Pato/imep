"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { HORARIOS, IGLESIA } from "../data/horarios";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  /** Sección donde estaba la persona al abrir (ver currentSection) */
  active: string;
}

// Todas las secciones, en el orden en que aparecen al bajar
const MOBILE_LINKS = [
  { id: "inicio", title: "Inicio" },
  { id: "nosotros", title: "Nosotros" },
  { id: "galeria", title: "Galería" },
  { id: "templo", title: "Templo" },
  { id: "horarios", title: "Horarios" },
  { id: "ministerios", title: "Iglesias" },
] as const;

/** La última sección cuyo inicio ya pasó la mitad de la pantalla */
export const currentSection = () => {
  let current: string = MOBILE_LINKS[0].id;
  for (const { id } of MOBILE_LINKS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.5) current = id;
  }
  return current;
};

/**
 * Menú móvil a pantalla completa, piedra oscura con detalles dorados.
 * Queda sobre el hero (z-45 > z-40) y debajo de la barra (z-50) para que el botón ✕ siga visible.
 * Sin animación de letras: solo un fundido de la cortina.
 */
const MobileMenu = ({ open, onClose, active }: MobileMenuProps) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (open) {
      gsap.set(root, { pointerEvents: "auto", visibility: "visible" });
      gsap.to(root, { opacity: 1, duration: 0.3, ease: "power1.out" });
    } else {
      gsap.to(root, {
        opacity: 0,
        duration: 0.25,
        ease: "power1.in",
        onComplete: () => gsap.set(root, { pointerEvents: "none", visibility: "hidden" }),
      });
    }
  }, [open]);

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={rootRef}
      aria-hidden={!open}
      className="invisible pointer-events-none fixed inset-0 z-45 flex flex-col overflow-y-auto opacity-0 desk:hidden
      bg-[#0c0a08] bg-[url('/assets/stone-wall.webp')] bg-cover bg-center"
    >
      {/* oscurece la piedra */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/80" />

      <div className="relative flex min-h-full flex-col px-7 pt-24 pb-10">
        {/* Enlaces */}
        <nav className="flex flex-col border-t border-white/10">
          {MOBILE_LINKS.map((item, i) => {
            const isActive = item.id === active;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={onClose}
                aria-current={isActive ? "location" : undefined}
                className="group flex items-center gap-5 border-b border-white/10 py-4"
              >
                <span className="font-luxury w-6 text-xs tabular-nums tracking-[0.2em] text-[#e8c9a0]/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`font-luxury text-2xl uppercase tracking-[0.12em] transition-colors ${
                    isActive ? "text-[#e8c9a0]" : "text-stone-100 group-active:text-[#e8c9a0]"
                  }`}
                >
                  {item.title}
                </span>
                {isActive ? (
                  <span className="ml-auto text-[10px] tracking-[0.25em] uppercase text-[#e8c9a0]/80">
                    Estás aquí
                  </span>
                ) : (
                  <span aria-hidden className="ml-auto text-lg text-white/30">→</span>
                )}
              </a>
            );
          })}
        </nav>

        {/* Pie: horarios + dirección */}
        <div className="mt-auto pt-10">
          <p className="text-[10px] tracking-[0.35em] uppercase text-[#e8c9a0]/80">Cultos</p>
          <ul className="mt-3 flex flex-col gap-1.5">
            {HORARIOS.map(({ dia, hora }) => (
              <li key={dia} className="font-luxury flex items-baseline gap-3 text-sm text-stone-300">
                <span className="uppercase tracking-[0.15em]">{dia}</span>
                <span className="mb-1 flex-1 border-b border-dotted border-[#e8c9a0]/25" />
                <span className="tabular-nums text-[#e8c9a0]">{hora}</span>
              </li>
            ))}
          </ul>
          <a
            href={IGLESIA.fichaGoogle}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex items-center gap-2 text-xs text-stone-400"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#e8c9a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {IGLESIA.direccion}
          </a>
          <div className="mt-3 flex items-center gap-5 text-xs text-stone-400">
            <a href={IGLESIA.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#e8c9a0" aria-hidden><path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.2V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" /></svg>
              Facebook
            </a>
            <a href={IGLESIA.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#e8c9a0" strokeWidth="2" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.6" fill="#e8c9a0" />
              </svg>
              Instagram
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
