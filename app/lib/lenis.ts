import type Lenis from "lenis";

/** Instancia única de Lenis (la crea page.tsx) para que otras secciones puedan usarla. */
export const lenisRef: { current: Lenis | null } = { current: null };
