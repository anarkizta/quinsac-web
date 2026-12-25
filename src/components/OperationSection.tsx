import SectionEyebrow from "@/components/SectionEyebrow";
import { monoStyle } from "@/lib/site";

const OPERATION_STAGES = [
  {
    index: "01",
    title: "Preparación",
    detail:
      "Lectura de planos, coordinación de especialidades y plan de intervención antes de movilizar recursos.",
  },
  {
    index: "02",
    title: "Ejecución",
    detail:
      "Montaje mecánico, eléctrico e instrumentación con control de calidad en cada interfaz.",
  },
  {
    index: "03",
    title: "Continuidad",
    detail:
      "Puesta en marcha, certificación y acompañamiento para sostener la operación en el tiempo.",
  },
] as const;

/** Bloque editorial de operación: conecta la secuencia visual con el método de trabajo. */
export default function OperationSection() {
  return (
    <section id="operacion" className="border-t border-white/[0.08] bg-[#12161A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6" data-reveal>
            <SectionEyebrow>01 · Operación</SectionEyebrow>
            <h2 className="mt-5 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#E8EDF0] text-balance sm:text-4xl">
              Del ensamble a la operación continua.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
              El registro visual resume nuestro método: preparar cada secuencia, intervenir con
              precisión y devolver la faena a marcha. El mismo estándar aplica en mantención,
              montaje y puesta en marcha.
            </p>
            <p
              className="mt-6 text-[10px] uppercase leading-5 tracking-[0.22em] text-zinc-500"
              style={monoStyle}
            >
              Secuencia · Ensamble 001–096 → Relevo → Operación 001–096
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden border border-white/[0.08] bg-[#161C21]">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3">
                <p
                  className="text-[10px] uppercase tracking-[0.24em] text-zinc-400"
                  style={monoStyle}
                >
                  Secuencia operativa
                </p>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 bg-[#82DF26]"
                />
              </div>
              <ol className="divide-y divide-white/[0.08]">
                {OPERATION_STAGES.map((stage, index) => (
                  <li
                    key={stage.index}
                    data-reveal
                    className="grid gap-3 px-5 py-5 sm:grid-cols-[5rem_1fr] sm:gap-6 sm:px-6"
                    style={{ transitionDelay: `${index * 70}ms` }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                      style={monoStyle}
                    >
                      {stage.index} · {stage.title}
                    </p>
                    <p className="text-sm leading-6 text-zinc-300">{stage.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
