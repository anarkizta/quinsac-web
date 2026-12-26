"use client";

import { useSyncExternalStore } from "react";
import { focusRing, monoStyle } from "@/lib/site";

type Theme = "dark" | "light";

const STORAGE_KEY = "quinsac-theme";

function subscribeToTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): Theme {
  return "dark";
}

function commitTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Sin almacenamiento disponible: el tema se mantiene solo en la sesión actual.
  }
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3.75" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M20.2 14.1A8.2 8.2 0 0 1 9.9 3.8 8.3 8.3 0 1 0 20.2 14.1Z" />
    </svg>
  );
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const isLight = theme === "light";
  const nextTheme: Theme = isLight ? "dark" : "light";
  const label = isLight ? "Cambiar a tema oscuro" : "Cambiar a tema claro";

  return (
    <button
      type="button"
      onClick={() => commitTheme(nextTheme)}
      aria-label={label}
      title={label}
      data-theme-toggle
      className={`theme-toggle pressable fixed bottom-4 right-4 z-[70] inline-flex min-h-11 items-center gap-2 border border-hairline-strong bg-surface-90 px-3.5 text-foreground backdrop-blur-md sm:bottom-5 sm:right-5 sm:px-4 ${focusRing}`}
      style={monoStyle}
    >
      <span aria-hidden="true" className="theme-toggle-icon inline-flex h-4 w-4 items-center justify-center">
        {isLight ? <MoonIcon /> : <SunIcon />}
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.18em] sm:text-[11px]">
        {isLight ? "Tema oscuro" : "Tema claro"}
      </span>
    </button>
  );
}
