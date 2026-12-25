import SectionEyebrow from "@/components/SectionEyebrow";
import { focusRing, monoStyle, SERVICES, TRANSVERSAL_CAPABILITIES } from "@/lib/site";

/** Oferta de servicios en grilla tipo bento con capacidades transversales. */
export default function ServicesSection() {
  return (
    <section id="servicios" className="border-t border-white/[0.08] bg-[#12161A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4" data-reveal>
            <SectionEyebrow>04 · Servicios</SectionEyebrow>
            <h2 className="mt-5 max-w-md text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#E8EDF0] text-balance sm:text-4xl">
              Cuatro frentes, una misma disciplina técnica.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
              Soluciones integrales para proyectos industriales y ambientales, desde los estudios
              previos hasta la ejecución, la certificación y el cierre.
            </p>
            <p
              className="mt-5 text-[10px] uppercase tracking-[0.22em] text-zinc-500"
              style={monoStyle}
            >
              Consultoría · Ingeniería · Tecnología aplicada · Montaje
            </p>
            <a
              href="#contacto"
              className={`pressable mt-8 inline-flex h-11 items-center justify-center gap-3 border border-white/[0.12] bg-[#161C21] px-5 text-[11px] uppercase tracking-[0.2em] text-zinc-200 hover:border-white/[0.24] hover:bg-[#1A2228] ${focusRing}`}
              style={monoStyle}
            >
              Solicitar propuesta
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="lg:col-span-8">
            <ul className="grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
              {SERVICES.map((service, index) => (
                <li
                  key={service.index}
                  data-reveal
                  className="capability-card group relative bg-[#161C21] p-6 sm:p-7"
                  style={{ transitionDelay: `${index * 70}ms` }}
                >
                  <p
                    className="text-[10px] uppercase tracking-[0.28em] text-zinc-500"
                    style={monoStyle}
                  >
                    {service.index} · Servicio
                  </p>
                  <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-[#E8EDF0]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-zinc-400">{service.description}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                    {service.items.map((item) => (
                      <li key={item} className="flex gap-3 text-[13px] leading-5 text-zinc-300">
                        <span
                          aria-hidden="true"
                          className="mt-[7px] h-1 w-1 shrink-0 bg-[#82DF26]"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border border-t-0 border-white/[0.08] bg-[#161C21] px-6 py-4">
              <span
                className="text-[10px] uppercase tracking-[0.24em] text-zinc-300"
                style={monoStyle}
              >
                Capacidades transversales
              </span>
              {TRANSVERSAL_CAPABILITIES.map((capability) => (
                <span
                  key={capability}
                  className="text-[10px] uppercase tracking-[0.18em] text-zinc-500"
                  style={monoStyle}
                >
                  {capability}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
