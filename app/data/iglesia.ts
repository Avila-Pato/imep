// Datos fijos de la iglesia (sin React: se pueden importar en el servidor)
export const IGLESIA = {
  direccion: "Pje. Volcán Tronador 859, El Bosque",
  coords: [-33.5821853, -70.6739371] as [number, number],
  googleMaps:
    "https://www.google.com/maps/dir/?api=1&destination=-33.5821853,-70.6739371",
  // ficha de Google Maps / Perfil de Empresa ("Iglesia IMEP El Bosque")
  fichaGoogle: "https://share.google/WNPMClXdH1knaFFLc",
  facebook: "https://www.facebook.com/iglesiajesus.untesoroparacompartir",
  instagram: "https://www.instagram.com/imep_central_/",
  waze: "https://waze.com/ul?ll=-33.5821853,-70.6739371&navigate=yes",
};

// weekday: 0 = Domingo … 6 = Sábado (Date.getDay)
export const HORARIOS = [
  { dia: "Martes", hora: "7:30 PM", weekday: 2, h: 19, m: 30 },
  { dia: "Jueves", hora: "7:30 PM", weekday: 4, h: 19, m: 30 },
  { dia: "Domingo", hora: "6:30 PM", weekday: 0, h: 18, m: 30 },
];
