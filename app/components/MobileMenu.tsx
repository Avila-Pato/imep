"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { NAV_ITEMS, type NavId } from "../data/nav";
import { HORARIOS, IGLESIA } from "../data/horarios";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  active?: NavId;
}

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
      className="invisible pointer-events-none fixed inset-0 z-45 flex flex-col overflow-y-auto opacity-0 md:hidden
      bg-[#0c0a08] bg-[url('/assets/stone-wall.webp')] bg-cover bg-center"
    >
      {/* oscurece la piedra */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/80" />

      <div className="relative flex min-h-full flex-col px-8 pt-28 pb-10">
        <p className="font-pinyon text-3xl leading-none text-[#e8c9a0]">Menú</p>
        <span className="mt-3 block h-px w-14 bg-linear-to-r from-[#e8c9a0]/70 to-transparent" />

        {/* Enlaces */}
        <nav className="mt-8 flex flex-col">
          {NAV_ITEMS.map((item, i) => {
            const isActive = item.id === active;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={onClose}
                className="group flex items-baseline gap-5 border-b border-white/10 py-5"
              >
                <span className="font-luxury w-6 text-xs tabular-nums tracking-[0.2em] text-[#e8c9a0]/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`font-luxury text-3xl uppercase tracking-[0.12em] transition-colors ${
                    isActive ? "text-[#e8c9a0]" : "text-stone-100 group-active:text-[#e8c9a0]"
                  }`}
                >
                  {item.title}
                </span>
                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 self-center rounded-full bg-[#e8c9a0]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Pie: horarios + dirección */}
        <div className="mt-auto pt-12">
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
            href={IGLESIA.googleMaps}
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
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
