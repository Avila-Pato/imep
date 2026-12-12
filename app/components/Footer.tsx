import Image from "next/image";
import { HORARIOS, IGLESIA } from "../data/iglesia";
import { NAV_ITEMS } from "../data/nav";
import { FacebookIcon, InstagramIcon, PinIcon } from "./SocialIcons";

const REDES = [
  { label: "Facebook", href: IGLESIA.facebook, Icon: FacebookIcon },
  { label: "Instagram", href: IGLESIA.instagram, Icon: InstagramIcon },
  { label: "Google Maps", href: IGLESIA.fichaGoogle, Icon: PinIcon },
];

const Titulo = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] tracking-[0.35em] uppercase text-[#e8c9a0]">{children}</p>
);

const Footer = () => (
  <footer
    data-nav-theme="dark"
    className="relative w-full overflow-hidden bg-[#0c0a08] text-[#f8f4ee]"
  >
    {/* Línea dorada con rombo (mismo adorno que el resto del sitio) */}
    <div aria-hidden className="flex items-center justify-center gap-3 pt-14">
      <span className="block h-px w-20 bg-linear-to-r from-transparent to-[#e8c9a0]/50 md:w-40" />
      <span className="block h-2 w-2 rotate-45 border border-[#e8c9a0]/70" />
      <span className="block h-px w-20 bg-linear-to-l from-transparent to-[#e8c9a0]/50 md:w-40" />
    </div>

    <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 pt-12 pb-14 md:px-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.8fr]">
      {/* Marca + redes */}
      <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
        <div className="flex items-center gap-3">
          <Image src="/logo3.webp" alt="Logo Imep Central" width={52} height={52} className="rounded-full" />
          <p className="font-luxury text-2xl tracking-wide">Imep Central</p>
        </div>
        <p className="font-luxury mt-4 max-w-xs text-sm leading-relaxed text-stone-300/80">
          Iglesia Misión Evangélica Pentecostal en la comuna de El Bosque, Santiago de Chile.
        </p>
        <ul className="mt-6 flex gap-3">
          {REDES.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8c9a0]/40 text-[#e8c9a0] transition-colors hover:bg-[#e8c9a0] hover:text-neutral-900"
              >
                <Icon size={16} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Horarios */}
      <div className="text-center sm:text-left">
        <Titulo>Cultos</Titulo>
        <ul className="mt-4 flex flex-col gap-2">
          {HORARIOS.map(({ dia, hora }) => (
            <li key={dia} className="font-luxury flex items-baseline gap-3 text-sm text-stone-300">
              <span className="uppercase tracking-[0.15em]">{dia}</span>
              <span className="mb-1 flex-1 border-b border-dotted border-[#e8c9a0]/25" />
              <span className="tabular-nums text-[#e8c9a0]">{hora}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Dirección */}
      <div className="text-center sm:text-left">
        <Titulo>Visítanos</Titulo>
        <a
          href={IGLESIA.fichaGoogle}
          target="_blank"
          rel="noopener noreferrer"
          className="font-luxury mt-4 inline-flex items-start gap-2 text-sm leading-relaxed text-stone-300 transition-colors hover:text-[#e8c9a0]"
        >
          <span className="mt-1 text-[#e8c9a0]"><PinIcon size={13} /></span>
          <span>
            {/* calle en una línea, comuna y ciudad en la otra */}
            {IGLESIA.direccion.split(", ")[0]}
            <br />
            {IGLESIA.direccion.split(", ")[1]}, Santiago de Chile
          </span>
        </a>
        <div className="mt-4 flex justify-center gap-4 text-[11px] tracking-[0.2em] uppercase sm:justify-start">
          <a href={IGLESIA.fichaGoogle} target="_blank" rel="noopener noreferrer" className="text-stone-400 transition-colors hover:text-[#e8c9a0]">
            Google Maps
          </a>
          <a href={IGLESIA.waze} target="_blank" rel="noopener noreferrer" className="text-stone-400 transition-colors hover:text-[#e8c9a0]">
            Waze
          </a>
        </div>
      </div>

      {/* Navegación */}
      <nav aria-label="Pie de página" className="text-center sm:text-left">
        <Titulo>Navegación</Titulo>
        <ul className="font-luxury mt-4 flex flex-col gap-2 text-sm text-stone-300">
          {NAV_ITEMS.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`} className="transition-colors hover:text-[#e8c9a0]">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>

    <div className="border-t border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-6 py-6 text-[11px] tracking-[0.15em] text-stone-500 md:flex-row md:justify-between md:px-12">
        <p>© {new Date().getFullYear()} Imep Central · El Bosque, Santiago de Chile</p>
        <p className="font-pinyon text-lg tracking-normal text-[#e8c9a0]/70">
          Señor, ¿a quién iremos?
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
