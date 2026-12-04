export const NAV_ITEMS = [
  { id: "inicio", title: "Inicio" },
  { id: "nosotros", title: "Nosotros" },
  { id: "horarios", title: "Horarios" },
  { id: "ministerios", title: "Ministerios" },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]["id"];
