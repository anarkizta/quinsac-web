import SectionEyebrow from "@/components/SectionEyebrow";
import { monoStyle } from "@/lib/site";

const VALUES = [
  "Talento humano como nuestro mayor patrimonio.",
  "Rapidez, seguridad y rigor en cada actuación.",
  "Innovación responsable y respeto por el entorno.",
  "Trabajo en equipo transparente y servicio al cliente.",
] as const;

const SECTORS = [
  "Minería",
  "Celulosa y papel",
  "Energía",
  "Refinerías",
  "Procesos industriales",
] as const;

const STATS = [
  { value: "+15", label: "Años de trayectoria" },
  { value: "02", label: "Sedes operativas" },
  { value: "05", label: "Sectores clave" },
] as const;

/** Bloque corporativo: trayectoria, propósito, valores y política integrada. */
export default function AboutSection() {
  return (
    <section id="nosotros" className="border-t border-white/[0.08] bg-[#12161A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5" data-reveal>
            <SectionEyebrow>03 · Quiénes somos</SectionEyebrow>
            <h2 className="mt-5 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#E8EDF0] text-balance sm:text-4xl">
              Talento e ingeniería al servicio de la operación.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
              Quinsac Limitada es una empresa de servicios integrales con más de 15 años de
              trayectoria. Nacimos en la industria de la celulosa y el papel, y hoy acompañamos
              proyectos en minería, metalurgia, energía, refinerías y procesos industriales.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
              Intervenimos en todas las etapas: desde la conceptualización y los estudios previos
              hasta la inspección durante la construcción, la puesta en marcha y la continuidad
              operativa.
            </p>

            <dl className="mt-8 grid grid-cols-3 border border-white/[0.08] bg-[#161C21]">
              {STATS.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`p-4 sm:p-5 ${index < STATS.length - 1 ? "border-r border-white/[0.08]" : ""}`}
                >
                  <dd className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
                    {stat.value}
                  </dd>
                  <dt
                    className="mt-2 text-[10px] uppercase leading-4 tracking-[0.2em] text-zinc-500"
                    style={monoStyle}
                  >
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>

            <p
              className="mt-6 text-[10px] uppercase leading-5 tracking-[0.22em] text-zinc-500"
              style={monoStyle}
            >
              Sectores de experiencia
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              {SECTORS.map((sector) => (
                <li
                  key={sector}
                  className="flex items-center gap-2 text-[11px] text-zinc-300"
                  style={monoStyle}
                >
                  <span aria-hidden="true" className="h-1 w-1 bg-[#82DF26]" />
                  {sector}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
              <article
                data-reveal
                className="bg-[#161C21] p-6 sm:p-7"
                style={{ transitionDelay: "0ms" }}
              >
                <h3
                  className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                  style={monoStyle}
                >
                  Misión
                </h3>
                <p className="mt-4 text-sm leading-6 text-zinc-300">
                  Prestar servicios garantizados con altos niveles de calidad, seguridad y
                  competitividad, construyendo relaciones de confianza desde los estudios previos
                  hasta la puesta en marcha.
                </p>
              </article>

              <article
                data-reveal
                className="bg-[#161C21] p-6 sm:p-7"
                style={{ transitionDelay: "80ms" }}
              >
                <h3
                  className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                  style={monoStyle}
                >
                  Visión
                </h3>
                <p className="mt-4 text-sm leading-6 text-zinc-300">
                  Ser la mejor alternativa en ingeniería, consultoría y gestión ambiental,
                  ofreciendo soluciones innovadoras y sustentables con precios competitivos.
                </p>
              </article>

              <article
                data-reveal
                className="bg-[#161C21] p-6 sm:p-7"
                style={{ transitionDelay: "160ms" }}
              >
                <h3
                  className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                  style={monoStyle}
                >
                  Valores
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {VALUES.map((value) => (
                    <li key={value} className="flex gap-3 text-sm leading-6 text-zinc-300">
                      <span
                        aria-hidden="true"
                        className="mt-[9px] h-1 w-1 shrink-0 bg-[#82DF26]"
                      />
                      {value}
                    </li>
                  ))}
                </ul>
              </article>

              <article
                data-reveal
                className="bg-[#161C21] p-6 sm:p-7"
                style={{ transitionDelay: "240ms" }}
              >
                <h3
                  className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                  style={monoStyle}
                >
                  Política integrada
                </h3>
                <p className="mt-4 text-sm leading-6 text-zinc-300">
                  Operamos con un compromiso integrado de calidad, seguridad y salud ocupacional.
                  Promovemos la mejora continua, la reducción del impacto ambiental y el
                  cumplimiento estricto de los requisitos legales y regulatorios.
                </p>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
