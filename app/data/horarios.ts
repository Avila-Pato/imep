import { useSyncExternalStore } from "react";

// Ubicación (sin dependencias de Leaflet: se puede importar en el servidor)
export const IGLESIA = {
  direccion: "Pje. Volcán Tronador 859, El Bosque",
  coords: [-33.5821853, -70.6739371] as [number, number],
  googleMaps:
    "https://www.google.com/maps/dir/?api=1&destination=-33.5821853,-70.6739371",
  waze: "https://waze.com/ul?ll=-33.5821853,-70.6739371&navigate=yes",
};

// weekday: 0 = Domingo … 6 = Sábado (Date.getDay)
export const HORARIOS = [
  { dia: "Martes", hora: "7:30 PM", weekday: 2, h: 19, m: 30 },
  { dia: "Jueves", hora: "7:30 PM", weekday: 4, h: 19, m: 30 },
  { dia: "Domingo", hora: "6:30 PM", weekday: 0, h: 18, m: 30 },
];

const DURACION_CULTO_MIN = 120;

export type Proximo = {
  index: number;
  /** "Hoy a las 7:30 PM" | "Mañana" | "En 3 días" | "En curso ahora" */
  label: string;
  enCurso: boolean;
  dias: number;
};

export function calcularProximo(now: Date): Proximo {
  let index = 0;
  let start = new Date(8.64e15);

  HORARIOS.forEach((c, i) => {
    const d = new Date(now);
    d.setHours(c.h, c.m, 0, 0);
    d.setDate(d.getDate() + ((c.weekday - now.getDay() + 7) % 7));
    // si ya terminó el de hoy, pasa a la próxima semana
    if (d.getTime() + DURACION_CULTO_MIN * 60_000 <= now.getTime()) {
      d.setDate(d.getDate() + 7);
    }
    if (d < start) {
      start = d;
      index = i;
    }
  });

  if (start <= now) return { index, label: "En curso ahora", enCurso: true, dias: 0 };

  const hoy = new Date(now);
  hoy.setHours(0, 0, 0, 0);
  const dia = new Date(start);
  dia.setHours(0, 0, 0, 0);
  const dias = Math.round((dia.getTime() - hoy.getTime()) / 86_400_000);

  const label =
    dias === 0
      ? `Hoy a las ${HORARIOS[index].hora}`
      : dias === 1
        ? "Mañana"
        : `En ${dias} días`;

  return { index, label, enCurso: false, dias };
}

// ── Reloj que se actualiza cada 30 s (null en el servidor → sin hydration mismatch)
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

/** Próximo culto según la hora actual. `null` durante el render del servidor. */
export function useProximoCulto(): Proximo | null {
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  return minute === null ? null : calcularProximo(new Date(minute * 60_000));
}
