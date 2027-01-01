import AxeBuilder from "@axe-core/playwright";
import { gotoHome } from "./helpers";
import { expect, test } from "./fixtures";

test.describe("Accesibilidad e interacción", () => {
  test("axe sin violaciones graves en la portada (tema inicial y alterno)", async ({
    page,
  }, testInfo) => {
    await gotoHome(page);
    // Recorre la página para revelar todos los bloques [data-reveal] antes del barrido.
    await page.evaluate(async () => {
      const step = Math.max(200, Math.round(window.innerHeight * 0.8));
      const total = document.documentElement.scrollHeight;
      for (let y = 0; y <= total; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => window.setTimeout(resolve, 60));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => window.setTimeout(resolve, 400));
    });
    await page.waitForTimeout(300);

    const summarize = (violations: Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"], theme: string) =>
      violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        theme,
        nodes: violation.nodes.map((node) => ({
          target: node.target.join(" "),
          summary: node.failureSummary,
        })),
      }));

    const initialTheme = (await page.locator("html").getAttribute("data-theme")) ?? "dark";
    const firstResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    let allViolations = summarize(firstResults.violations, initialTheme);

    // Segundo barrido en el tema alterno para cubrir ambos esquemas de tokens.
    await page.locator("[data-theme-toggle]").click();
    await page.waitForTimeout(400);
    const secondResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    allViolations = allViolations.concat(
      summarize(secondResults.violations, initialTheme === "dark" ? "light" : "dark")
    );

    if (allViolations.length > 0) {
      testInfo.annotations.push({
        type: "axe-violations",
        description: JSON.stringify(allViolations, null, 2),
      });
      console.log(`[axe ${testInfo.project.name}]`, JSON.stringify(allViolations, null, 2));
    }

    const blocking = allViolations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious"
    );
    expect(
      blocking.map((violation) => `${violation.theme}:${violation.id} (${violation.nodes.length})`),
      "Violaciones axe graves o críticas"
    ).toEqual([]);
  });

  test("menú móvil: abre, cierra con Escape y al navegar", async ({ page }) => {
    const viewport = page.viewportSize();
    test.skip(
      viewport === null || viewport.width >= 1024,
      "El menú móvil solo aplica a viewports <1024 px"
    );

    await gotoHome(page);
    const button = page.locator('button[aria-controls="menu-movil"]');
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toHaveAttribute("aria-label", "Abrir menú");

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveAttribute("aria-label", "Cerrar menú");
    const menu = page.locator("#menu-movil");
    await expect(menu).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveCount(0);

    await button.click();
    await menu.getByRole("link", { name: /Ensamble/ }).click();
    await expect(menu).toHaveCount(0);
    await expect(page).toHaveURL(/#ensamble$/);
  });

  test("pestañas de certificación: clic y teclado (flechas, Home, End)", async ({ page }) => {
    await gotoHome(page);
    const tablist = page.getByRole("tablist", {
      name: "Certificaciones eléctricas y de combustibles",
    });
    await tablist.scrollIntoViewIfNeeded();

    const tabs = tablist.getByRole("tab");
    await expect(tabs).toHaveCount(5);
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(page.locator("#cert-panel")).toContainText("TC4");

    await page.keyboard.press("End");
    await expect(tabs.nth(4)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(4)).toBeFocused();
    await expect(page.locator("#cert-panel")).toContainText("TC7");

    await page.keyboard.press("Home");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(0)).toBeFocused();

    await tabs.nth(3).click();
    await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#cert-panel")).toContainText("TC6 · Gas");
    await expect(page.locator("#cert-panel")).toHaveAttribute(
      "aria-labelledby",
      "cert-tab-tc6"
    );
  });

  test("switch de Minera Centinela alterna overlay y estado accesible", async ({ page }) => {
    await gotoHome(page);
    const toggle = page.getByRole("switch", { name: "Nebulización en Minera Centinela" });
    await toggle.scrollIntoViewIfNeeded();
    const overlay = page.locator("#proyecto-centinela .centinela-overlay");

    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(toggle).toContainText("Sin control");
    await expect(overlay).toHaveAttribute("data-active", "false");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect(toggle).toContainText("Nebulización activa");
    await expect(overlay).toHaveAttribute("data-active", "true");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(overlay).toHaveAttribute("data-active", "false");
  });

  test("cambio de tema persiste tras recargar", async ({ page }) => {
    await gotoHome(page);
    const html = page.locator("html");
    const initialTheme = (await html.getAttribute("data-theme")) ?? "dark";
    const nextTheme = initialTheme === "dark" ? "light" : "dark";
    const toggle = page.locator("[data-theme-toggle]");

    await expect(toggle).toHaveAttribute(
      "aria-label",
      initialTheme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"
    );
    await toggle.click();

    await expect(html).toHaveAttribute("data-theme", nextTheme);
    await expect(toggle).toHaveAttribute(
      "aria-label",
      nextTheme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"
    );
    const stored = await page.evaluate(() => window.localStorage.getItem("quinsac-theme"));
    expect(stored).toBe(nextTheme);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(html).toHaveAttribute("data-theme", nextTheme);
    await expect(toggle).toHaveAttribute(
      "aria-label",
      nextTheme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"
    );

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", initialTheme);
    const storedAfter = await page.evaluate(() => window.localStorage.getItem("quinsac-theme"));
    expect(storedAfter).toBe(initialTheme);
  });
});
