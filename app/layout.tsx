import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { DESKTOP_QUERY } from "./lib/media";
import { HORARIOS, IGLESIA } from "./data/iglesia";



const luxurious = localFont({
  src: "./fonts/LuxuriousRoman-Regular.ttf",
  variable: "--font-luxurious",
});

const pinyon = localFont({
  src: "./fonts/PinyonScript-Regular.ttf",
  variable: "--font-pinyon",
})

const voyage = localFont({
  src: "./fonts/Voyage-Regular.ttf",
  variable: "--font-voyager",
})

const DESCRIPTION =
  "Templo Imep Central, un espacio de fe y comunidad en el corazón de la ciudad. Descubre nuestras actividades, servicios y eventos diseñados para fortalecer tu espíritu y conectar con otros creyentes. ¡Únete a nosotros en este viaje de crecimiento espiritual y camaradería!";

// Íconos (favicon.ico, icon.png, apple-icon.png) e imagen para compartir
// (opengraph-image.jpg) están en app/ y Next.js los agrega solo.
export const metadata: Metadata = {
  // dirección real: necesaria para que WhatsApp/Facebook encuentren la imagen
  metadataBase: new URL("https://www.iglesiaimep.com"),
  title: "Imep Central | Iglesia Misión Evangélica Pentecostal en El Bosque",
  description: DESCRIPTION,
  keywords: [
    "Imep Central",
    "IMEP",
    "iglesia evangélica",
    "Misión Evangélica Pentecostal",
    "iglesia El Bosque",
    "iglesia pentecostal Santiago",
    "cultos",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Imep Central",
    description: DESCRIPTION,
    url: "/",
    siteName: "Imep Central",
    locale: "es_CL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};


const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hhmm = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Church",
  name: "Imep Central",
  alternateName: ["Iglesia Misión Evangélica Pentecostal", "Iglesia IMEP El Bosque"],
  url: "https://www.iglesiaimep.com",
  logo: "https://www.iglesiaimep.com/icon.png",
  image: "https://www.iglesiaimep.com/opengraph-image.jpg",
  description: DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Pje. Volcán Tronador 859",
    addressLocality: "El Bosque",
    addressRegion: "Región Metropolitana",
    addressCountry: "CL",
  },
  geo: { "@type": "GeoCoordinates", latitude: IGLESIA.coords[0], longitude: IGLESIA.coords[1] },
  hasMap: IGLESIA.googleMaps,
  // une el sitio con la ficha de Google Maps
  sameAs: [IGLESIA.fichaGoogle],
  openingHoursSpecification: HORARIOS.map((c) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: DAY[c.weekday],
    opens: hhmm(c.h, c.m),
    closes: hhmm(c.h + 2, c.m),
  })),
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode;}>) {

  return (
    <html
      lang="es"
      className={`${luxurious.variable} ${pinyon.variable} ${voyage.variable} h-full antialiased`}
      suppressHydrationWarning

    >
      <head>
        {/* Pantalla de carga solo en escritorio, una vez por visita (sessionStorage: sale al
            entrar de nuevo, no al recargar). En celular/tablet o si ya se vio, se oculta antes de pintar.
            Para volver a verla: abrir el sitio con ?intro (ej. localhost:3000/?intro) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var h=document.documentElement;if(!matchMedia(${JSON.stringify(DESKTOP_QUERY)}).matches)h.classList.add("intro-seen");else if(/[?&]intro(=|&|$)/.test(location.search))sessionStorage.removeItem("imep-intro-seen");else if(sessionStorage.getItem("imep-intro-seen"))h.classList.add("intro-seen")}catch(e){}`,
          }}
        />
        <style>{`html.intro-seen .site-loader{display:none!important}`}</style>
        {/* Datos estructurados para Google (nombre, dirección, horarios de culto) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-full flex flex-col">
          {children}
        </body>
    </html>
  );
}
