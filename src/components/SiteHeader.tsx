"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { focusRing, monoStyle, NAV_LINKS } from "@/lib/site";

/**
 * Cabecera fija con logo oficial, navegación de escritorio y panel móvil.
 * El menú se cierra con Escape, al elegir un enlace o al pasar a escritorio.
 */
export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-header-bg backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px] lg:px-10">
        <a
          href="#inicio"
          aria-label="Quinsac Limitada, ir al inicio"
          className={`inline-flex shrink-0 items-center ${focusRing}`}
        >
          <Image
            src="/brand/logo-quinsac.png"
            alt="Quinsac Limitada"
            width={894}
            height={279}
            preload
            className="h-8 w-auto sm:h-9 lg:h-10"
          />
        </a>

        <nav aria-label="Navegación principal" className="hidden lg:block">
          <ul
            className="flex items-center gap-5 text-[10px] uppercase tracking-[0.2em] text-zinc-400 xl:gap-7 xl:text-[11px]"
            style={monoStyle}
          >
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`nav-link hover:text-foreground ${focusRing}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#contacto"
            className={`pressable hidden h-10 items-center justify-center bg-accent-lime px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-ink hover:bg-accent-lime-hover lg:inline-flex ${focusRing}`}
            style={monoStyle}
          >
            Cotizar proyecto
          </a>

          <button
            type="button"
            aria-controls="menu-movil"
            aria-expanded={open}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((current) => !current)}
            className={`pressable inline-flex h-10 w-10 items-center justify-center border border-hairline-strong bg-surface text-foreground hover:border-hairline-stronger hover:bg-surface-elevated lg:hidden ${focusRing}`}
          >
            <span aria-hidden="true" className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-[5px] h-px w-5 bg-foreground transition-transform duration-200 ease-out motion-reduce:transition-none ${
                  open ? "translate-y-[3px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[11px] h-px w-5 bg-foreground transition-transform duration-200 ease-out motion-reduce:transition-none ${
                  open ? "-translate-y-[3px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="menu-movil"
          className="mobile-menu absolute inset-x-0 top-full z-50 border-t border-hairline bg-menu-bg shadow-[0_24px_48px_var(--floating-shadow)] backdrop-blur-md lg:hidden"
        >
          <nav
            aria-label="Navegación móvil"
            className="mx-auto max-h-[calc(100svh-4rem)] w-full max-w-[1440px] overflow-y-auto px-5 pb-6 pt-2 sm:px-8"
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map((link, index) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between border-b border-hairline py-4 text-[12px] uppercase tracking-[0.2em] text-zinc-200 hover:text-foreground ${focusRing}`}
                    style={monoStyle}
                  >
                    <span className="flex items-center gap-4">
                      <span className="text-[10px] text-zinc-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {link.label}
                    </span>
                    <span aria-hidden="true" className="text-zinc-500">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <a
              href="#contacto"
              onClick={() => setOpen(false)}
              className={`pressable mt-5 flex h-11 items-center justify-center bg-accent-lime px-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-ink hover:bg-accent-lime-hover ${focusRing}`}
              style={monoStyle}
            >
              Cotizar proyecto
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
