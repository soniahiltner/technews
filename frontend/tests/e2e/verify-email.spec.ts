import { expect, test } from "@playwright/test";

test("muestra éxito cuando el enlace de verificación es válido", async ({ page }) => {
  await page.goto("/verify-email");

  await expect(
    page.getByRole("heading", { level: 1, name: "Correo verificado" }),
  ).toBeVisible();

  const loginLink = page.getByRole("link", { name: "Iniciar sesión" });
  await expect(loginLink).toBeVisible();

  const foreground = await loginLink.evaluate((element) =>
    getComputedStyle(element).color,
  );
  const background = await page.evaluate(() =>
    getComputedStyle(document.body).backgroundColor,
  );
  expect(foreground).not.toBe(background);
});

test("muestra fracaso cuando el enlace de verificación no es válido", async ({ page }) => {
  await page.goto("/verify-email?error=invalid_token");

  await expect(
    page.getByRole("heading", { name: "No se pudo verificar el correo" }),
  ).toBeVisible();
});
