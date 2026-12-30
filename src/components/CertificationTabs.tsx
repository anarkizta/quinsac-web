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

      <figure className="mt-3 overflow-hidden border border-hairline bg-background">
        <figcaption
          className="flex items-center justify-between gap-3 border-b border-hairline px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-zinc-500"
          style={monoStyle}
        >
          <span>Esquema de inspección</span>
          <span aria-hidden="true">R-03</span>
        </figcaption>
        <svg
          viewBox="0 0 320 112"
          className="block h-auto w-full"
          fill="none"
          role="img"
          aria-label="Esquema frontal de un tablero eléctrico industrial con hileras de interruptores y acentos en verde lima"
        >
          <rect
            x="10"
            y="10"
            width="300"
            height="92"
            stroke="var(--hairline-strong)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="24"
            y1="27"
            x2="296"
            y2="27"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="66"
            y1="27"
            x2="66"
            y2="39"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="160"
            y1="27"
            x2="160"
            y2="39"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="254"
            y1="27"
            x2="254"
            y2="39"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="26"
            y="39"
            width="80"
            height="48"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="120"
            y="39"
            width="80"
            height="48"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="214"
            y="39"
            width="80"
            height="48"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          {[37, 53, 69, 85].map((x) => (
            <g key={x}>
              <line
                x1={x}
                y1="45"
                x2={x}
                y2="81"
                stroke="var(--hairline-strong)"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={x + 8}
                y1="45"
                x2={x + 8}
                y2="81"
                stroke="var(--hairline-strong)"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
          {[131, 147, 163, 179].map((x) => (
            <g key={x}>
              <line
                x1={x}
                y1="45"
                x2={x}
                y2="81"
                stroke="var(--hairline-strong)"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={x + 8}
                y1="45"
                x2={x + 8}
                y2="81"
                stroke="var(--hairline-strong)"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
          {[225, 241, 257, 273].map((x) => (
            <g key={x}>
              <line
                x1={x}
                y1="45"
                x2={x}
                y2="81"
                stroke="var(--hairline-strong)"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={x + 8}
                y1="45"
                x2={x + 8}
                y2="81"
                stroke="var(--hairline-strong)"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
          <rect x="59" y="49" width="4" height="4" fill="var(--accent-lime)" />
          <rect x="155" y="49" width="4" height="4" fill="var(--accent-lime)" />
          <rect x="249" y="49" width="4" height="4" fill="var(--accent-lime)" />
          <line
            x1="24"
            y1="92"
            x2="296"
            y2="92"
            stroke="var(--hairline-strong)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="40"
            y1="87"
            x2="40"
            y2="92"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="160"
            y1="87"
            x2="160"
            y2="92"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="280"
            y1="87"
            x2="280"
            y2="92"
            stroke="var(--hairline-stronger)"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </figure>
    </div>
  );
}
