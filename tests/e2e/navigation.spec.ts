import { FOOTER_NAV_LINKS, NAV_LINKS } from "../../src/lib/site";
import { gotoHome } from "./helpers";
import { expect, test } from "./fixtures";

test.describe("Navegación y contenido base", () => {
  test("todos los enlaces de navegación apuntan a anclas existentes", async ({ page }) => {
    await gotoHome(page);
    const anchors = [...NAV_LINKS, ...FOOTER_NAV_LINKS];

    for (const link of anchors) {
      const count = await page.locator(link.href).count();
      expect(count, `Falta destino para ${link.label} (${link.href})`).toBeGreaterThan(0);
    }
  });

  test("metadatos, idioma, h1 único y copy permitido", async ({ page }) => {
    await gotoHome(page);

    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page).toHaveTitle(/Quinsac/);
    await expect(page.locator("main#contenido")).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/obras civiles/i);
    expect(bodyText).toMatch(/Ensamble/);
    expect(bodyText).toMatch(/Operación/);
  });

  test("navegación de escritorio desplaza a la sección y actualiza el hash", async ({ page }) => {
    const viewport = page.viewportSize();
    test.skip(
      viewport === null || viewport.width < 1024,
      "La navegación horizontal solo es visible en escritorio"
    );

    await gotoHome(page);
    const nav = page.getByRole("navigation", { name: "Navegación principal" });
    await nav.getByRole("link", { name: "Servicios" }).click();

    await expect(page).toHaveURL(/#servicios$/);
    await expect(page.locator("#servicios")).toBeInViewport();
  });
});
