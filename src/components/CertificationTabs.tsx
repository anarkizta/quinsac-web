"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { CERTIFICATIONS, focusRing, monoStyle } from "@/lib/site";

/**
 * Selector hairline de certificaciones R-03.
 * Mantiene el resumen estático en la franja técnica y muestra aquí el alcance
 * de la norma activa con navegación por teclado y anuncio accesible.
 */
export default function CertificationTabs() {
  const [activeCode, setActiveCode] = useState<string>(CERTIFICATIONS[0].code);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeCertification =
    CERTIFICATIONS.find((item) => item.code === activeCode) ?? CERTIFICATIONS[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % CERTIFICATIONS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + CERTIFICATIONS.length) % CERTIFICATIONS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = CERTIFICATIONS.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    const nextCertification = CERTIFICATIONS[nextIndex];
    setActiveCode(nextCertification.code);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Certificaciones eléctricas y de combustibles"
        className="grid grid-cols-6 gap-1.5"
      >
        {CERTIFICATIONS.map((certification, index) => {
          const isActive = certification.code === activeCode;
          return (
            <button
              key={certification.code}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`cert-tab-${certification.code.toLowerCase()}`}
              aria-selected={isActive}
              aria-controls="cert-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveCode(certification.code)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`inline-flex min-h-11 items-center justify-center border px-2 text-[10px] uppercase tracking-[0.12em] transition-colors duration-150 ${index < 3 ? "col-span-2" : "col-span-3"} ${
                isActive
                  ? "border-accent-border bg-surface-elevated font-semibold text-accent-text"
                  : "border-hairline bg-surface text-zinc-500 hover:border-hairline-strong hover:text-zinc-200"
              } ${focusRing}`}
              style={monoStyle}
            >
              {certification.code}
            </button>
          );
        })}
      </div>

      <div
        id="cert-panel"
        role="tabpanel"
        aria-labelledby={`cert-tab-${activeCertification.code.toLowerCase()}`}
        aria-live="polite"
        className="mt-3 flex min-h-10 items-start border-t border-hairline pt-3 text-[12px] leading-5 text-zinc-400"
      >
        <p>
          <span className="font-semibold text-accent-text" style={monoStyle}>
            {activeCertification.code}
          </span>
          {" · "}
          {activeCertification.scope}
        </p>
      </div>
    </div>
  );
}
