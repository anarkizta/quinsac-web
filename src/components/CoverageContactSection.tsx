import SectionEyebrow from "@/components/SectionEyebrow";
import { focusRing, monoStyle } from "@/lib/site";

const OFFICES = [
  {
    index: "01",
    name: "Casa Matriz",
    city: "Los Ángeles",
    address: "Parcela N°8, Sector El Porvenir",
    region: "Región del Biobío · Chile",
  },
  {
    index: "02",
    name: "Sucursal Norte",
    city: "Calama",
    address: "Salar de Tara 554, Villa Los Salares",
    region: "Región de Antofagasta · Chile",
  },
] as const;

/** Cobertura operativa en dos sedes y vías directas de contacto. */
export default function CoverageContactSection() {
  return (
    <section id="cobertura" className="relative overflow-hidden border-t border-hairline bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 70% at 8% 100%, var(--hero-glow-1) 0%, var(--hero-glow-2) 45%, var(--glow-transparent) 72%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7" data-reveal>
            <SectionEyebrow>07 · Cobertura y contacto</SectionEyebrow>
            <h2 className="mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground text-balance sm:text-4xl">
              Dos sedes, presencia de Biobío al norte grande.
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
              Desde Los Ángeles y Calama acompañamos proyectos industriales y ambientales con
              equipos locales y una misma forma de trabajar.
            </p>

            <div className="mt-8 grid gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-2">
              {OFFICES.map((office, index) => (
                <article
                  key={office.index}
                  className="bg-surface p-6 sm:p-7"
                  data-reveal
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <p
                      className="text-[10px] uppercase tracking-[0.26em] text-zinc-500"
                      style={monoStyle}
                    >
                      {office.name}
                    </p>
                    <span
                      className="text-[10px] uppercase tracking-[0.2em] text-zinc-500"
                      style={monoStyle}
                    >
                      {office.index}
                    </span>
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-foreground">
                    {office.city}
                  </h3>
                  <address className="mt-4 not-italic">
                    <p className="text-sm leading-6 text-zinc-300">{office.address}</p>
                    <p className="mt-1 text-sm leading-6 text-zinc-500">{office.region}</p>
                  </address>
                </article>
              ))}
            </div>

            <p
              className="mt-5 text-[10px] uppercase tracking-[0.22em] text-zinc-500"
              style={monoStyle}
            >
              Base operativa · Biobío ↔ Antofagasta
            </p>
          </div>

          <div id="contacto" className="scroll-mt-24 lg:col-span-5" data-reveal>
            <div className="border border-hairline bg-surface-90 p-6 sm:p-8">
              <p
                className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                style={monoStyle}
              >
                Contacto directo
              </p>
              <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-[-0.02em] text-foreground sm:text-3xl">
                Conversemos tu próximo proyecto.
              </h3>
              <p className="mt-4 text-sm leading-6 text-zinc-400">
                Cuéntanos tu desafío y te responderemos desde nuestra sede en Los Ángeles o
                Calama.
              </p>

              <dl className="mt-7 space-y-5">
                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                    style={monoStyle}
                  >
                    Correo
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href="mailto:contacto@quinsac.cl"
                      className={`text-lg font-medium text-zinc-100 underline decoration-hairline-subtle underline-offset-4 transition-colors duration-150 hover:text-accent-text hover:decoration-accent-text ${focusRing}`}
                    >
                      contacto@quinsac.cl
                    </a>
                  </dd>
                </div>

                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                    style={monoStyle}
                  >
                    Teléfonos
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-zinc-300">
                    <a
                      href="tel:96950030"
                      className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                    >
                      9695 0030
                    </a>
                    <span aria-hidden="true" className="text-zinc-600">
                      /
                    </span>
                    <a
                      href="tel:71382007"
                      className={`transition-colors duration-150 hover:text-foreground ${focusRing}`}
                    >
                      7138 2007
                    </a>
                  </dd>
                </div>

                <div>
                  <dt
                    className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                    style={monoStyle}
                  >
                    Web
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href="https://www.quinsac.cl"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-sm text-zinc-300 transition-colors duration-150 hover:text-foreground ${focusRing}`}
                    >
                      www.quinsac.cl
                    </a>
                  </dd>
                </div>
              </dl>

              <a
                href="mailto:contacto@quinsac.cl?subject=Cotizaci%C3%B3n%20de%20proyecto%20-%20Quinsac"
                className={`pressable mt-8 flex h-12 items-center justify-center gap-3 bg-accent-lime px-5 text-[12px] font-semibold uppercase tracking-[0.2em] text-accent-ink hover:bg-accent-lime-hover ${focusRing}`}
                style={monoStyle}
              >
                Cotizar proyecto
                <span aria-hidden="true">↗</span>
              </a>
              <p
                className="mt-4 text-[10px] uppercase leading-5 tracking-[0.2em] text-zinc-500"
                style={monoStyle}
              >
                Respuesta directa · Los Ángeles / Calama
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
