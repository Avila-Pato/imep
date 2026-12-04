// Señal de "la página ya cargó": la emite la pantalla de carga (SiteLoader) al
// empezar a desvanecerse. Las animaciones del hero esperan esta señal para no
// reproducirse detrás de la pantalla de carga ni mientras faltan imágenes.

let ready = false;
const listeners = new Set<() => void>();

/** Ejecuta `cb` cuando la página esté lista (o de inmediato si ya lo está). Devuelve la limpieza. */
export const onSiteReady = (cb: () => void) => {
  if (ready) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export const isSiteReady = () => ready;

export const markSiteReady = () => {
  if (ready) return;
  ready = true;
  document.documentElement.classList.add("site-ready");
  listeners.forEach((cb) => cb());
  listeners.clear();
};
