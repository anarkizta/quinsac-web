import Image from "next/image";
import { focusRing, FOOTER_NAV_LINKS, monoStyle } from "@/lib/site";

/** Pie de página con identidad, navegación y datos de contacto. */
export default function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <a
              href="#inicio"
              aria-label="Quinsac Limitada, volver al inicio"
              className={`inline-flex items-center ${focusRing}`}
            >
              <Image
                src="/brand/logo-quinsac.png"
                alt="Quinsac Limitada"
                width={894}
                height={279}
                className="h-10 w-auto"
              />
            </a>
            <p className="mt-5 max-w-sm text-sm leading-6 text-zinc-400">
              El talento es nuestro Patrimonio. Soluciones innovadoras en ingeniería aplicada a
              las necesidades de nuestros clientes.
            </p>
          </div>

          <nav aria-label="Navegación del pie de página" className="lg:col-span-3">
            <p
              className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
              style={monoStyle}
            >
              Navegación
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`text-sm text-zinc-400 transition-colors duration-150 hover:text-foreground ${focusRing}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p
              className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
              style={monoStyle}
            >
              Contacto
            </p>
            <div className="mt-4 space-y-2 text-sm leading-6 text-zinc-400">
              <p>
                <a
                  href="mailto:contacto@quinsac.cl"
                  className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                >
                  contacto@quinsac.cl
                </a>
              </p>
              <p>
                <a
                  href="tel:96950030"
                  className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                >
                  9695 0030
                </a>{" "}
                ·{" "}
                <a
                  href="tel:71382007"
                  className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                >
                  7138 2007
                </a>
              </p>
              <p>Parcela N°8, Sector El Porvenir · Los Ángeles, Biobío</p>
              <p>Salar de Tara 554, Villa Los Salares · Calama, Antofagasta</p>
              <p>
                <a
                  href="https://www.quinsac.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                >
                  www.quinsac.cl
                </a>
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col gap-3 border-t border-hairline pt-6 text-[10px] uppercase tracking-[0.24em] text-zinc-500 sm:flex-row sm:items-center sm:justify-between"
          style={monoStyle}
        >
          <p>© 2026 Quinsac Limitada</p>
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent-lime" />
            Biobío · Antofagasta · Chile
          </p>
        </div>
      </div>
    </footer>
  );
}
