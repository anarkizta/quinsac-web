import Image from "next/image";
import SectionEyebrow from "@/components/SectionEyebrow";
import { monoStyle, PROJECTS } from "@/lib/site";

/** Casos relevantes con fotografía real extraída del brochure corporativo. */
export default function ProjectsSection() {
  return (
    <section id="proyectos" className="border-t border-white/[0.08] bg-[#12161A]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          data-reveal
        >
          <div>
            <SectionEyebrow>05 · Proyectos</SectionEyebrow>
            <h2 className="mt-5 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#E8EDF0] text-balance sm:text-4xl">
              Experiencia desplegada en faena.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">
            Casos ejecutados junto a operaciones de minería, refinería y procesos industriales en
            el norte y sur de Chile.
          </p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, index) => (
            <article
              key={project.index}
              data-reveal
              className="project-card group flex flex-col bg-[#161C21]"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-white/[0.08] bg-[#0E1215]">
                <Image
                  src={project.image}
                  alt={project.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="project-image object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12161A]/65 via-transparent to-transparent"
                />
                <span
                  className="absolute left-4 top-4 border border-white/[0.14] bg-[#12161A]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.22em] text-zinc-200 backdrop-blur-sm"
                  style={monoStyle}
                >
                  Caso {project.index}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p
                  className="text-[10px] uppercase tracking-[0.22em] text-zinc-500"
                  style={monoStyle}
                >
                  {project.location}
                </p>
                <h3 className="mt-3 text-lg font-semibold tracking-[-0.01em] text-[#E8EDF0]">
                  {project.client}
                </h3>
                <p className="mt-3 text-sm font-medium leading-6 text-zinc-300">
                  {project.scope}
                </p>
                <p className="mt-1 text-sm leading-6 text-zinc-500">{project.detail}</p>
                <p
                  className="mt-auto pt-6 text-[10px] uppercase tracking-[0.24em] text-zinc-500"
                  style={monoStyle}
                >
                  <span
                    aria-hidden="true"
                    className="mr-2 inline-block h-1 w-1 align-middle bg-[#82DF26]"
                  />
                  {project.sector}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p
          className="mt-5 text-[10px] uppercase leading-5 tracking-[0.2em] text-zinc-500"
          style={monoStyle}
        >
          Sectores de experiencia · Minería · Celulosa y papel · Energía · Refinerías · Procesos
          industriales
        </p>
      </div>
    </section>
  );
}
