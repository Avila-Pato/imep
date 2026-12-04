// Versión "escritorio" (con animaciones): pantalla ancha Y mouse.
// Celulares y tablets (también en horizontal) usan la versión estática.
// Debe coincidir con las variantes `desk:` / `nodesk:` de globals.css.
export const DESKTOP_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

export const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches;
