import { expect, test } from "@playwright/test";

test("muestra éxito cuando el enlace de verificación es válido", async ({ page }) => {
  await page.goto("/verify-email");

  await expect(
    page.getByRole("heading", { level: 1, name: "Correo verificado" }),
  ).toBeVisible();
});

test("muestra fracaso cuando el enlace de verificación no es válido", async ({ page }) => {
  await page.goto("/verify-email?error=invalid_token");

  await expect(
    page.getByRole("heading", { name: "No se pudo verificar el correo" }),
  ).toBeVisible();
});
