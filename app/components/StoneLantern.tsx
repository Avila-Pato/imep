"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Capa oscura sobre la piedra con un "agujero" de luz que sigue al cursor.
 * Colócala como primer hijo de una sección con `relative` y fondo de piedra;
 * escucha el mouse sobre esa sección (su elemento padre).
 */
const StoneLantern = ({ radio = 240 }: { radio?: number }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const glow = glowRef.current;
    const root = overlay?.parentElement;
    if (!overlay || !glow || !root) return;

    const lamp = { r: 0 };
    const setRadius = () => overlay.style.setProperty("--r", `${lamp.r}px`);
    const glowX = gsap.quickTo(glow, "x", { duration: 0.35, ease: "power3" });
    const glowY = gsap.quickTo(glow, "y", { duration: 0.35, ease: "power3" });

    let mouseX = -9999;
    let mouseY = -9999;
    const place = () => {
      const r = root.getBoundingClientRect();
      overlay.style.setProperty("--x", `${mouseX - r.left}px`);
      overlay.style.setProperty("--y", `${mouseY - r.top}px`);
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      place();
      glowX(mouseX);
      glowY(mouseY);
    };
    const onEnter = () => {
      gsap.to(lamp, { r: radio, duration: 0.5, ease: "power2.out", onUpdate: setRadius });
      gsap.to(glow, { opacity: 1, duration: 0.3 });
    };
    const onLeave = () => {
      gsap.to(lamp, { r: 0, duration: 0.4, ease: "power2.in", onUpdate: setRadius });
      gsap.to(glow, { opacity: 0, duration: 0.3 });
    };

    root.addEventListener("mousemove", onMove);
    root.addEventListener("mouseenter", onEnter);
    root.addEventListener("mouseleave", onLeave);
    // al hacer scroll sin mover el mouse, la luz sigue bajo el cursor
    window.addEventListener("scroll", place, { passive: true });

    return () => {
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseenter", onEnter);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", place);
      gsap.killTweensOf([lamp, glow]);
    };
  }, [radio]);

  return (
    <>
      <div
        ref={overlayRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-black/85"
        style={{
          maskImage:
            "radial-gradient(circle var(--r, 0px) at var(--x, 50%) var(--y, 50%), transparent 0%, black 100%)",
          WebkitMaskImage:
            "radial-gradient(circle var(--r, 0px) at var(--x, 50%) var(--y, 50%), transparent 0%, black 100%)",
        }}
      />
      {/* Brillo suave que sigue al cursor */}
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-50 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0
        bg-[radial-gradient(circle,rgba(255,255,255,0.15)_0%,transparent_70%)]"
      />
    </>
  );
};

export default StoneLantern;
