import { expect, test } from "@playwright/test";
import pg from "pg";

async function cleanTestDatabase() {
  const connectionString = process.env.TEST_DATABASE_URL;
  if (!connectionString) {
    throw new Error("TEST_DATABASE_URL is required for test cleanup");
  }
  if (!/(^|[/?])[^/?]*(test|testing)[^/?]*(?:[/?]|$)/i.test(connectionString)) {
    throw new Error("Refusing cleanup: TEST_DATABASE_URL is not a testing database");
  }

  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query(
      'TRUNCATE TABLE "session", "account", "verification", "user" CASCADE',
    );
  } finally {
    await client.end();
  }
}

async function setEmailVerified(email: string) {
  const connectionString = process.env.TEST_DATABASE_URL;
  if (!connectionString) throw new Error("TEST_DATABASE_URL is required");
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    await client.query(
      'UPDATE "user" SET "emailVerified" = true WHERE "email" = $1',
      [email],
    );
  } finally {
    await client.end();
  }
}

test.beforeEach(async () => {
  await cleanTestDatabase();
});

test("solicita eliminación desde el perfil y vuelve al login", async ({ page }) => {
  await page.goto("/register");
  const uniqueEmail = `delete-${Date.now()}@example.com`;

  await page.getByLabel("Nombre").fill("Delete User");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByLabel("Contraseña").fill("admin123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await page.waitForTimeout(500);
  await setEmailVerified(uniqueEmail);

  await page.goto("/login");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByLabel("Contraseña").fill("admin123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).not.toHaveURL(/\/login$/);

  await page.goto("/onboarding");
  await page.getByRole("button", { name: /Inteligencia artificial/ }).click();
  await page.getByRole("button", { name: /Desarrollo de software/ }).click();
  await page.getByRole("button", { name: /Ciberseguridad/ }).click();
  await page.getByRole("radio", { name: "Inteligencia artificial" }).check();
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page).not.toHaveURL(/\/onboarding$/);

  await page.goto("/profile");
  await expect(
    page.getByRole("heading", { name: "Perfil" }),
  ).toBeVisible();

  const pauseUntil = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const localPauseUntil = new Date(
    pauseUntil.getTime() - pauseUntil.getTimezoneOffset() * 60_000,
  ).toISOString().slice(0, 16);
  await page.getByLabel("Pausar hasta").fill(localPauseUntil);
  await page.getByRole("button", { name: "Pausar resumen" }).click();
  await expect(page.getByText("Resumen pausado")).toBeVisible();
  await page.getByRole("button", { name: "Reactivar resumen" }).click();
  await expect(page.getByRole("button", { name: "Pausar resumen" })).toBeVisible();

  await page.getByRole("button", { name: "Eliminar cuenta" }).click();
  await expect(
    page.getByRole("button", { name: "Eliminar mi cuenta" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Eliminar mi cuenta" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
