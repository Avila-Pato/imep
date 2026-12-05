// ─────────────────────────────────────────────────────────────────────────────
// IGLESIAS IMEP — se muestran en la sección "Ministerios".
// `image`: ruta en /public (ej. "/assets/iglesias/pintana.jpg"). Por ahora son
// fotos provisorias de /assets/church: reemplázalas por las de cada iglesia.
// `reunion`: horario o dato corto (opcional). `facebook`: enlace (opcional).
// ─────────────────────────────────────────────────────────────────────────────

export type Ministerio = {
  id: string;
  nombre: string;
  /** Frase corta que acompaña al nombre */
  lema: string;
  descripcion: string;
  /** Cuándo se reúne (opcional) */
  reunion?: string;
  facebook?: string;
  /** Templo aún en construcción */
  enConstruccion?: boolean;
  image: string;
};

export const items: Ministerio[] = [
  {
    id: "pintana",
    nombre: "La Pintana",
    lema: "IMEP La Pintana",
    descripcion:
      "Una congregación hermana que comparte la misma fe y el mismo llamado: llevar el evangelio a su comuna.",
    facebook: "https://www.facebook.com/imep.pintana",
    image: "/assets/church/1.webp",
  },
  {
    id: "granja",
    nombre: "La Granja",
    lema: "IMEP La Granja",
    descripcion:
      "Hermanos que adoran, oran y sirven juntos, siendo luz para las familias de La Granja.",
    facebook: "https://www.facebook.com/profile.php?id=61573868724026",
    image: "/assets/church/2.webp",
  },
  {
    id: "pudahuel",
    nombre: "Pudahuel",
    lema: "IMEP Pudahuel",
    descripcion:
      "Una iglesia que crece en la Palabra y abre sus puertas a todo el que busca a Dios en Pudahuel.",
    facebook: "https://www.facebook.com/profile.php?id=61562327573102",
    image: "/assets/church/3.webp",
  },
  {
    id: "renca",
    nombre: "Renca",
    lema: "IMEP Renca",
    descripcion:
      "Una congregación unida en la fe, que adora a Dios y sirve con amor a las familias de Renca.",
    image: "/assets/church/5.webp",
  },
  {
    id: "lota",
    nombre: "Lota",
    lema: "IMEP Lota",
    descripcion:
      "Hermanos que llevan el mensaje de esperanza en Cristo y abren sus puertas a toda la comunidad de Lota.",
    image: "/assets/church/6.webp",
  },
  {
    id: "huechuraba",
    nombre: "Huechuraba",
    lema: "IMEP Huechuraba",
    descripcion:
      "Un nuevo templo que se está levantando con fe y esfuerzo. Pronto abrirá sus puertas a la comunidad.",
    enConstruccion: true,
    image: "/assets/church/4.webp",
  },
];
