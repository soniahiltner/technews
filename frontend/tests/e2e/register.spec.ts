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
    await client.query("TRUNCATE TABLE \"session\", \"account\", \"verification\", \"user\" CASCADE");
  } finally {
    await client.end();
  }
}

test.beforeEach(async () => {
  await cleanTestDatabase();
});

test("no muestra el error de script durante la carga inicial", async ({ page }) => {
  const scriptErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && message.text().includes("Encountered a script tag")) {
      scriptErrors.push(message.text());
    }
  });

  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1, name: "Iniciar sesión" })).toBeVisible();

  expect(scriptErrors).toEqual([]);
});

test("llega a la página de registro y completa el formulario", async ({ page }) => {
  await page.goto("/register");

  await expect(page).toHaveURL(/\/register$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Crear cuenta" }),
  ).toBeVisible();

  await page.getByLabel("Nombre").fill("danadedo");
  await page.getByLabel("Email").fill("dana@dedo.com");
  await page.getByLabel("Contraseña").fill("admin123");

  await expect(page.getByLabel("Nombre")).toHaveValue("danadedo");
  await expect(page.getByLabel("Email")).toHaveValue("dana@dedo.com");
  await expect(page.getByLabel("Contraseña")).toHaveValue("admin123");
});

test("crea una cuenta desde el formulario de registro", async ({ page }) => {
  await page.goto("/register");

  const uniqueEmail = `playwright-${Date.now()}@example.com`;

  await page.getByLabel("Nombre").fill("danadedo");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByLabel("Contraseña").fill("admin123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page).toHaveURL("/");
  await expect(page.getByText("Has iniciado sesión correctamente.")).toBeVisible();
  await expect(page.getByText("Hola, danadedo")).toBeVisible();
});
