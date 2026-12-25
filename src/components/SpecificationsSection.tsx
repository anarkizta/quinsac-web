import SectionEyebrow from "@/components/SectionEyebrow";
import { monoStyle } from "@/lib/site";

const SPEC_CELLS = [
  {
    label: "Trayectoria",
    value: "+15 años",
    detail:
      "Ingeniería aplicada desde la celulosa y el papel hasta minería, energía y refinerías.",
  },
  {
    label: "Sedes operativas",
    value: "02",
    detail: "Los Ángeles, Biobío · Calama, Antofagasta.",
  },
  {
    label: "Certificaciones",
    value: "TE1 · TC4 · TC6 · TC7 · TC5",
    detail:
      "Instalaciones eléctricas, combustibles líquidos, gas, centrales térmicas y equipos a presión DS 10.",
  },
  {
    label: "Piping y estanques",
    value: "AC · INOX · HDPE",
    detail: "Fabricación, montaje y soldaduras calificadas en cañerías.",
  },
  {
    label: "Gestión ambiental",
    value: "SEIA · PAS",
    detail: "DIA, EIA, permisos sectoriales, residuos, cierres y cumplimiento normativo.",
  },
  {
    label: "Registro aéreo",
    value: "RPAS",
    detail: "Topografía, fotogrametría, inspección y monitoreo de faenas e infraestructura.",
  },
] as const;

/** Celdas breves de especificaciones técnicas y operativas. */
export default function SpecificationsSection() {
  return (
    <section
      id="especificaciones"
      className="border-t border-white/[0.08] bg-[#12161A]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          data-reveal
        >
          <div>
            <SectionEyebrow>06 · Especificaciones</SectionEyebrow>
            <h2 className="mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#E8EDF0] text-balance sm:text-4xl">
              Ficha técnica de capacidades.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
            Datos breves para evaluar alcance, estándares y cobertura antes de coordinar una
            visita técnica.
          </p>
        </div>

        <dl className="mt-10 grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
          {SPEC_CELLS.map((cell, index) => (
            <div
              key={cell.label}
              className="flex flex-col bg-[#161C21] p-6 sm:p-7"
              data-reveal
              style={{ transitionDelay: `${index * 60}ms` }}
            >
              <dt
                className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                style={monoStyle}
              >
                <span
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 bg-[#82DF26]"
                />
                {cell.label}
              </dt>
              <dd className="mt-4 text-xl font-semibold leading-snug tracking-[-0.01em] text-[#E8EDF0] sm:text-2xl">
                {cell.value}
              </dd>
              <dd className="mt-3 border-t border-white/[0.08] pt-3 text-[13px] leading-6 text-zinc-400">
                {cell.detail}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
