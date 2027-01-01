import { expect, type Page } from "@playwright/test";

export const STAGE_SELECTOR = "#registro-visual";
export const STAGE_DRIVER_SELECTOR = "#recorrido";
export const FRAME_COUNT = 96;
export const ENSAMBLE_END = 0.46;
export const RELEVO_END = 0.54;
export const STATIC_FRAME = "048";

export const CALLOUT_IDS = [
  "ensamble-planificacion",
  "ensamble-montaje",
  "ensamble-puesta-en-marcha",
  "relevo",
  "operacion-preparacion",
  "operacion-ejecucion",
  "operacion-continuidad",
] as const;

export type StagePhase = "ensamble" | "relevo" | "operacion";

/** Espera a que la landing esté hidratada y el componente de scroll montado. */
export async function gotoHome(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const section = page.locator(STAGE_SELECTOR);
  await expect(section).toBeVisible();
  await expect(section).toHaveAttribute("data-phase", /^(ensamble|relevo|operacion|estatico)$/);
}

/**
 * Desplaza la ventana al progreso `p ∈ [0, 1]` usando el mismo driver de scroll
 * que ScrollFrameStage: la sección completa en escritorio y #registro-visual en móvil.
 */
export async function scrollToStageProgress(page: Page, progress: number) {
  return page.evaluate((p) => {
    const section = document.querySelector<HTMLElement>("#registro-visual");
    if (!section) throw new Error("No se encontró #registro-visual");

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const driver =
      (isDesktop ? section.closest<HTMLElement>("[data-stage-scroll]") : null) ?? section;
    const rect = driver.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) throw new Error("La sección no tiene recorrido de scroll");

    const docTop = window.scrollY + rect.top;
    const target = docTop + Math.min(1, Math.max(0, p)) * scrollable;
    window.scrollTo(0, target);
    return target;
  }, progress);
}

export function expectedFrameNumber(progress: number): number {
  if (progress <= ENSAMBLE_END) {
    const sequenceProgress = Math.min(1, Math.max(0, progress / ENSAMBLE_END));
    return Math.round(sequenceProgress * (FRAME_COUNT - 1)) + 1;
  }
  const sequenceProgress = Math.min(
    1,
    Math.max(0, (progress - RELEVO_END) / (1 - RELEVO_END))
  );
  return Math.round(sequenceProgress * (FRAME_COUNT - 1)) + 1;
}

export function expectedCalloutIndex(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  if (p < ENSAMBLE_END) {
    return Math.min(2, Math.floor(p / (ENSAMBLE_END / 3)));
  }
  if (p < RELEVO_END) return 3;
  const operationSpan = 1 - RELEVO_END;
  return 4 + Math.min(2, Math.floor((p - RELEVO_END) / (operationSpan / 3)));
}

export function expectedPhase(progress: number): StagePhase {
  if (progress <= ENSAMBLE_END) return "ensamble";
  if (progress < RELEVO_END) return "relevo";
  return "operacion";
}

/** Devuelve el ancho de scroll horizontal excedente (debe ser <= 1 px). */
export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
}
