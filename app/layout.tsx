import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { DESKTOP_QUERY } from "./lib/media";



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
  title: "Imep Central",
  description: DESCRIPTION,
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


export default function RootLayout({children}: Readonly<{children: React.ReactNode;}>) {

  return (
    <html
      lang="en"
      className={`${luxurious.variable} ${pinyon.variable} ${voyage.variable} h-full antialiased`}
      suppressHydrationWarning

    >
      <head>
        {/* Pantalla de carga solo en escritorio y solo la primera visita: en celular/tablet
            o si ya se vio, se oculta antes de pintar.
            Para volver a verla: abrir el sitio con ?intro (ej. localhost:3000/?intro) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var h=document.documentElement;if(!matchMedia(${JSON.stringify(DESKTOP_QUERY)}).matches)h.classList.add("intro-seen");else if(/[?&]intro(=|&|$)/.test(location.search))localStorage.removeItem("imep-intro-seen");else if(localStorage.getItem("imep-intro-seen"))h.classList.add("intro-seen")}catch(e){}`,
          }}
        />
        <style>{`html.intro-seen .site-loader{display:none!important}`}</style>
      </head>
      <body className="min-h-full flex flex-col">
          {children}
        </body>
    </html>
  );
}
