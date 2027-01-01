import { test as base, expect } from "@playwright/test";

type Fixtures = {
  consoleErrors: string[];
};

/**
 * Fixture automática: recolecta errores de consola y excepciones no capturadas
 * de cada página y falla la prueba al finalizar si hubo alguno.
 */
export const test = base.extend<Fixtures>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => {
        errors.push(`pageerror: ${error.message}`);
      });
      page.on("console", (message) => {
        if (message.type() === "error") {
          errors.push(`console.error: ${message.text()}`);
        }
      });

      await use(errors);

      expect(errors, "La página emitió errores de consola o excepciones").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
