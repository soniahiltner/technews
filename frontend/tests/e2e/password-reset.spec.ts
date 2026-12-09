import { expect, test } from "@playwright/test";

test("muestra el formulario para solicitar una recuperación", async ({ page }) => {
  await page.goto("/forgot-password");

  await expect(
    page.getByRole("heading", { level: 1, name: "Recuperar contraseña" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar enlace" })).toBeVisible();
});

test("muestra un token inválido como un enlace no disponible", async ({ page }) => {
  await page.goto("/reset-password?error=INVALID_TOKEN");

  await expect(
    page.getByRole("heading", { level: 1, name: "El enlace no está disponible" }),
  ).toBeVisible();
});
