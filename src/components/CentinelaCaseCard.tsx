"use client";

import { useState } from "react";
import Image from "next/image";
import { focusRing, monoStyle, type Project } from "@/lib/site";

type CentinelaCaseCardProps = {
  project: Project;
  index: number;
};

/**
 * Tarjeta del caso Minera Centinela con ficha técnica de estado ilustrativa.
 * El conmutador alterna el overlay neutro y la nota de estado, sin alterar
 * el aspect ratio ni animar propiedades de layout.
 */
export default function CentinelaCaseCard({ project, index }: CentinelaCaseCardProps) {
  const [isNebulizing, setIsNebulizing] = useState(false);

  return (
    <article
      id="proyecto-centinela"
      data-reveal
      className="project-card group scroll-mt-28 overflow-hidden border border-hairline bg-surface"
      style={{ transitionDelay: `${index * 70}ms` }}
    >
      <div className="relative aspect-[16/9] overflow-hidden border-b border-hairline bg-surface-deep">
        <Image
          src={project.image}
          alt={project.alt}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="project-image object-cover"
        />
        <div
          aria-hidden="true"
          data-active={isNebulizing ? "true" : "false"}
          className="centinela-overlay pointer-events-none absolute inset-0"
        />
        <span
          className="absolute left-4 top-4 z-10 border border-hairline-badge bg-surface-80 px-2.5 py-1 text-[10px] uppercase tracking-[0.22em] text-zinc-200 backdrop-blur-sm"
          style={monoStyle}
        >
          Caso {project.index}
        </span>
      </div>

      <div className="p-5">
        <p
          className="text-[10px] uppercase tracking-[0.22em] text-zinc-500"
          style={monoStyle}
        >
          {project.location}
        </p>
        <h4 className="mt-2 text-lg font-semibold tracking-[-0.01em] text-foreground">
          {project.client}
        </h4>
        <p className="mt-2 text-[13px] font-medium leading-6 text-zinc-300">
          {project.scope}
        </p>
        <p className="mt-0.5 text-[13px] leading-6 text-zinc-500">{project.detail}</p>
        <p
          className="mt-4 border-t border-hairline pt-3 text-[10px] uppercase tracking-[0.24em] text-zinc-500"
          style={monoStyle}
        >
          <span
            aria-hidden="true"
            className="mr-2 inline-block h-1 w-1 align-middle bg-accent-lime"
          />
          {project.sector}
        </p>

        <div className="mt-4 border-t border-hairline pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className="text-[10px] uppercase tracking-[0.2em] text-zinc-500"
              style={monoStyle}
            >
              Ficha de estado
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isNebulizing}
              aria-label="Nebulización en Minera Centinela"
              onClick={() => setIsNebulizing((value) => !value)}
              className={`inline-flex min-h-11 items-center gap-2 border px-3 text-[10px] uppercase tracking-[0.14em] transition-colors duration-150 ${
                isNebulizing
                  ? "border-accent-border bg-surface-elevated text-accent-text"
                  : "border-hairline bg-surface text-zinc-300 hover:border-hairline-strong"
              } ${focusRing}`}
              style={monoStyle}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 border ${
                  isNebulizing ? "border-accent-lime bg-accent-lime" : "border-zinc-500"
                }`}
              />
              {isNebulizing ? "Nebulización activa" : "Nebulización en reposo"}
            </button>
          </div>
          <p
            aria-live="polite"
            className="mt-2 min-h-10 text-[11px] leading-5 text-zinc-400"
          >
            {isNebulizing
              ? "Nebulización representada sobre chancador primario y secundario. Ficha ilustrativa."
              : "Sistema supresor en reposo. Activa la ficha para visualizar la nebulización en el chancador."}
          </p>
        </div>
      </div>
    </article>
  );
}
