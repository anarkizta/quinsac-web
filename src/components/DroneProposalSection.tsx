import SectionEyebrow from "@/components/SectionEyebrow";
import { focusRing, monoStyle } from "@/lib/site";

const DRONE_DELIVERABLES = [
  {
    index: "01",
    title: "Plan de vuelo",
    detail: "Definición de área, resolución, condiciones operacionales y coordinación en faena.",
  },
  {
    index: "02",
    title: "Captura georreferenciada",
    detail: "Fotografía y video aéreo con registro posicional para cada campaña.",
  },
  {
    index: "03",
    title: "Procesamiento técnico",
    detail: "Fotogrametría, ortomosaicos, nubes de puntos y modelos de elevación.",
  },
  {
    index: "04",
    title: "Entrega accionable",
    detail: "Topografía, cubicaciones, avance de obras e inspección de infraestructura.",
  },
] as const;

const DRONE_USES = [
  "Topografía",
  "Fotogrametría",
  "Inspección",
  "Monitoreo ambiental",
] as const;

/** Propuesta técnica editorial para levantamientos aéreos con drones (RPAS). */
export default function DroneProposalSection() {
  return (
    <section
      id="dron"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#12161A]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 68% at 92% 12%, rgba(30, 92, 55, 0.28) 0%, rgba(30, 92, 55, 0.08) 45%, rgba(18, 22, 26, 0) 72%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5" data-reveal>
            <SectionEyebrow>02 · Propuesta técnica con drones</SectionEyebrow>
            <h2 className="mt-5 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#E8EDF0] text-balance sm:text-4xl">
              Lectura aérea para decisiones en terreno.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
              Levantamos información geométrica y visual de faenas, infraestructura y entorno con
              equipos RPAS. Convertimos el registro aéreo en datos verificables para ingeniería,
              supervisión y gestión ambiental.
            </p>
            <a
              href="#contacto"
              className={`mt-8 inline-flex items-center gap-3 border-b border-[#82DF26] pb-1 text-[11px] uppercase tracking-[0.2em] text-[#E8EDF0] transition-colors duration-150 hover:text-[#82DF26] ${focusRing}`}
              style={monoStyle}
            >
              Evaluar levantamiento aéreo
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="lg:col-span-7">
            <div
              className="overflow-hidden border border-white/[0.08] bg-[#161C21]"
              data-reveal
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3 sm:px-6">
                <p
                  className="text-[10px] uppercase tracking-[0.24em] text-zinc-400"
                  style={monoStyle}
                >
                  Recorrido RPAS · 4 entregables
                </p>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 bg-[#82DF26]"
                />
              </div>
              <ol className="grid gap-px bg-white/[0.08] sm:grid-cols-2">
                {DRONE_DELIVERABLES.map((deliverable, index) => (
                  <li
                    key={deliverable.index}
                    className="bg-[#161C21] p-5 sm:p-6"
                    data-reveal
                    style={{ transitionDelay: `${index * 70}ms` }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.26em] text-zinc-500"
                      style={monoStyle}
                    >
                      {deliverable.index}
                    </p>
                    <h3 className="mt-3 text-base font-semibold tracking-[-0.01em] text-[#E8EDF0]">
                      {deliverable.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-6 text-zinc-400">
                      {deliverable.detail}
                    </p>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.08] px-5 py-4 sm:px-6">
                {DRONE_USES.map((use) => (
                  <span
                    key={use}
                    className="text-[10px] uppercase tracking-[0.18em] text-zinc-500"
                    style={monoStyle}
                  >
                    {use}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
