import {
  STAGE_DRIVER_SELECTOR,
  STAGE_SELECTOR,
  STATIC_FRAME,
  gotoHome,
  scrollToStageProgress,
} from "./helpers";
import { expect, test } from "./fixtures";

test.describe("ScrollFrameStage · prefers-reduced-motion", () => {
  test("muestra el encuadre estático y no reacciona al scroll", async ({ page }) => {
    await gotoHome(page);
    const section = page.locator(STAGE_SELECTOR);
    const driver = page.locator(STAGE_DRIVER_SELECTOR);

    await expect(section).toHaveAttribute("data-reduced-motion", "true");
    await expect(section).toHaveAttribute("data-phase", "estatico");
    await expect(section).toHaveAttribute("data-sequence", "ensamble");
    await expect(section).toHaveAttribute("data-frame", STATIC_FRAME);
    await expect(section.getByText(new RegExp(`^F ${STATIC_FRAME} / 096$`))).toBeVisible();
    await expect(section.getByText("FIJO", { exact: true })).toBeVisible();
    await expect(section.locator('[data-callout][data-visible="true"]')).toHaveCount(0);
    await expect(driver).toHaveAttribute("data-stage-state", "estatico");

    const snapshot = await section.evaluate((element) => ({ ...(element as HTMLElement).dataset }));

    await scrollToStageProgress(page, 0.62);
    await page.waitForTimeout(400);
    await scrollToStageProgress(page, 0.92);
    await page.waitForTimeout(400);

    const after = await section.evaluate((element) => ({ ...(element as HTMLElement).dataset }));
    expect(after.phase).toBe("estatico");
    expect(after.frame).toBe(snapshot.frame);
    expect(after.sequenceProgress).toBe("0.000");
    expect(after.transition).toBe("0");
    await expect(section.locator('[data-callout][data-visible="true"]')).toHaveCount(0);
    await expect(section.getByText(new RegExp(`^F ${STATIC_FRAME} / 096$`))).toBeVisible();
  });

  test("alternar la preferencia en caliente limpia callouts y pasa a estático", async ({ page }) => {
    await gotoHome(page);
    const section = page.locator(STAGE_SELECTOR);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await scrollToStageProgress(page, 0.78);
    await expect(section).toHaveAttribute("data-reduced-motion", "false");
    await expect(section).toHaveAttribute("data-phase", "operacion");
    await expect(section.locator('[data-callout][data-visible="true"]')).toHaveCount(1);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(section).toHaveAttribute("data-reduced-motion", "true");
    await expect(section).toHaveAttribute("data-phase", "estatico");
    await expect(section).toHaveAttribute("data-frame", STATIC_FRAME);
    await expect(section.locator('[data-callout][data-visible="true"]')).toHaveCount(0);
    await expect(section.getByText(/^F 048 \/ 096$/)).toBeVisible();
  });
});
