import type { ReactNode } from "react";
import { monoStyle } from "@/lib/site";

/** Etiqueta editorial con guion lima para encabezar secciones. */
export default function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p
      className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-zinc-400"
      style={monoStyle}
    >
      <span aria-hidden="true" className="h-px w-8 bg-accent-lime" />
      {children}
    </p>
  );
}
