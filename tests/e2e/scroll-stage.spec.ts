import fs from "node:fs";
import path from "node:path";
import {
  CALLOUT_IDS,
  STAGE_DRIVER_SELECTOR,
  STAGE_SELECTOR,
  expectedCalloutIndex,
  expectedFrameNumber,
  expectedPhase,
  gotoHome,
  horizontalOverflow,
  scrollToStageProgress,
  type StagePhase,
} from "./helpers";
import { expect, test } from "./fixtures";

const CHECKPOINTS: Array<{ progress: number; callout: number }> = [
  { progress: 0.1, callout: 0 },
  { progress: 0.23, callout: 1 },
  { progress: 0.38, callout: 2 },
  { progress: 0.5, callout: 3 },
  { progress: 0.62, callout: 4 },
  { progress: 0.78, callout: 5 },
  { progress: 0.92, callout: 6 },
];

const SCREENSHOT_PROGRESS = new Set([0.23, 0.5, 0.78]);

function isCompactViewport(page: Parameters<typeof horizontalOverflow>[0]) {
  const viewport = page.viewportSize();
  return viewport !== null && viewport.width < 1024;
}

test.describe("ScrollFrameStage · Modo A", () => {
  test("dimensiona el canvas con DPR limitado, HUD y poster estático", async ({ page }) => {
    await gotoHome(page);
    const section = page.locator(STAGE_SELECTOR);
    const canvas = section.locator("canvas");

    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute("role", "img");

    // El HUD confirma que el primer fotograma ya se dibujó y decodificó.
    await expect(section.getByText(/^F 001 \/ 096$/)).toBeVisible();

    const metrics = await canvas.evaluate((element: HTMLCanvasElement) => {
      const rect = element.getBoundingClientRect();
      return {
        width: element.width,
        height: element.height,
        clientWidth: element.clientWidth,
        clientHeight: element.clientHeight,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        cssWidth: rect.width,
        cssHeight: rect.height,
      };
    });

    expect(metrics.clientWidth).toBeGreaterThan(0);
    expect(metrics.clientHeight).toBeGreaterThan(0);
    expect(metrics.width).toBe(Math.round(metrics.clientWidth * metrics.dpr));
    expect(metrics.height).toBe(Math.round(metrics.clientHeight * metrics.dpr));
    expect(metrics.cssWidth).toBeGreaterThan(100);

    // Poster estático elegido por <picture> según breakpoint.
    const poster = section.locator("picture img");
    await expect(poster).toHaveAttribute("alt", "");
    const posterSrc = await poster.evaluate((img: HTMLImageElement) => img.currentSrc);
    if (isCompactViewport(page)) {
      expect(posterSrc).toContain("/frames/ensamble/sm/frame_047.webp");
    } else {
      expect(posterSrc).toContain("/frames/ensamble/frame_047.webp");
    }

    // En móvil/tablet el recorrido es de 360svh; en escritorio la sección es sticky de 100svh.
    if (isCompactViewport(page)) {
      const sectionHeight = await section.evaluate((element) => element.getBoundingClientRect().height);
      const viewportHeight = await page.evaluate(() => window.innerHeight);
      expect(sectionHeight).toBeGreaterThanOrEqual(viewportHeight * 3.5);
    }
  });

  test("carga la variante sm en viewports <1024 px y hd en escritorio", async ({ page }, testInfo) => {
    const frameRequests: string[] = [];
    const errors: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.pathname.startsWith("/frames/")) frameRequests.push(url.pathname);
    });
    page.on("requestfailed", (request) => {
      const url = new URL(request.url());
      if (url.pathname.startsWith("/frames/")) {
        errors.push(`${url.pathname}: ${request.failure()?.errorText ?? "failed"}`);
      }
    });

    await gotoHome(page);
    const section = page.locator(STAGE_SELECTOR);
    const compact = isCompactViewport(page);
    const expectedVariant = compact ? "sm" : "hd";

    await expect(section).toHaveAttribute("data-frame-variant", expectedVariant);
    await expect
      .poll(() => frameRequests.some((item) => item.endsWith("frame_001.webp")), {
        message: "No se solicitó el primer fotograma",
      })
      .toBe(true);
    await expect
      .poll(() => frameRequests.some((item) => item.endsWith("frame_047.webp")), {
        message: "No se solicitó el poster estático",
      })
      .toBe(true);

    const wrongVariant = frameRequests.filter((item) =>
      compact ? !item.includes("/sm/") : item.includes("/sm/")
    );
    expect(wrongVariant, `Variante incorrecta en ${testInfo.project.name}`).toEqual([]);
    expect(errors, "Solicitudes de frames fallidas").toEqual([]);
  });

  test("sincroniza fases, frames, callouts y HUD durante el recorrido", async ({ page }, testInfo) => {
    await gotoHome(page);
    const section = page.locator(STAGE_SELECTOR);
    const driver = page.locator(STAGE_DRIVER_SELECTOR);
    const compact = isCompactViewport(page);

    await expect(section.getByText(/^F 001 \/ 096$/)).toBeVisible();

    for (const checkpoint of CHECKPOINTS) {
      const phase: StagePhase = expectedPhase(checkpoint.progress);
      await scrollToStageProgress(page, checkpoint.progress);

      await expect(section).toHaveAttribute("data-phase", phase);

      if (phase !== "relevo") {
        const expectedFrame = expectedFrameNumber(checkpoint.progress);
        await expect
          .poll(
            async () =>
              section.evaluate((element, expected) => {
                const frame = Number(element.dataset.frame);
                const hud =
                  Array.from(element.querySelectorAll("p"))
                    .map((node) => node.textContent?.trim() ?? "")
                    .find((text) => /^F (?:\d{3}|---) \/ 096$/.test(text)) ?? "";
                const frameText = `F ${String(frame).padStart(3, "0")} / 096`;
                return Math.abs(frame - expected) <= 1 && hud === frameText;
              }, expectedFrame),
            { message: `Frame/HUD sin sincronizar en p=${checkpoint.progress}` }
          )
          .toBe(true);

        await expect(section).toHaveAttribute("data-sequence", phase);

        await expect(driver).toHaveAttribute(
          "data-stage-state",
          phase === "ensamble" ? "ensamble" : "operacion"
        );

        if (phase === "operacion" && checkpoint.progress === 0.92) {
          await expect(driver).not.toHaveAttribute("data-stage-transition", /.*/);
        }
      } else {
        await expect
          .poll(async () => Number(await section.getAttribute("data-transition")))
          .toBeGreaterThan(0);
        await expect
          .poll(async () => Number(await section.getAttribute("data-transition")))
          .toBeLessThan(1);
      }

      const activeCalloutId = CALLOUT_IDS[expectedCalloutIndex(checkpoint.progress)];
      const visibleCallouts = section.locator('[data-callout][data-visible="true"]');
      await expect(visibleCallouts).toHaveCount(1);
      await expect(visibleCallouts).toHaveAttribute("data-callout", activeCalloutId);

      expect(
        await horizontalOverflow(page),
        `Overflow horizontal en ${testInfo.project.name} p=${checkpoint.progress}`
      ).toBeLessThanOrEqual(1);

      if (SCREENSHOT_PROGRESS.has(checkpoint.progress)) {
        const file = testInfo.outputPath(`stage-${Math.round(checkpoint.progress * 100)}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        await page.screenshot({ path: file });
      }
    }

    // En compacto el HUD se lee con frames reales, nunca con guiones.
    if (compact) {
      await expect(section.getByText(/^F \d{3} \/ 096$/)).toBeVisible();
    }
  });

  test("el relevo es reversible y no deja transforms colgados", async ({ page }) => {
    await gotoHome(page);
    const section = page.locator(STAGE_SELECTOR);
    const driver = page.locator(STAGE_DRIVER_SELECTOR);

    await scrollToStageProgress(page, 0.92);
    await expect(section).toHaveAttribute("data-phase", "operacion");
    await expect(section).toHaveAttribute("data-sequence", "operacion");
    await expect(driver).toHaveAttribute("data-stage-state", "operacion");

    await scrollToStageProgress(page, 0.23);
    await expect(section).toHaveAttribute("data-phase", "ensamble");
    await expect(section).toHaveAttribute("data-sequence", "ensamble");
    await expect(driver).toHaveAttribute("data-stage-state", "ensamble");
    await expect(section.locator('[data-callout="ensamble-montaje"]')).toHaveAttribute(
      "data-visible",
      "true"
    );
    await expect(section.locator('[data-callout="operacion-continuidad"]')).toHaveAttribute(
      "data-visible",
      "false"
    );
  });
});
