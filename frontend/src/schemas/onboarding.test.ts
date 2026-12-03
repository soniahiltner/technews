import { describe, expect, it } from "vitest";
import {
  onboardingPreferencesInputSchema,
  onboardingResponseSchema,
} from "./onboarding";

describe("onboarding schemas", () => {
  it("acepta 3 categorías distintas con una principal seleccionada", () => {
    const result = onboardingPreferencesInputSchema.safeParse({
      language: "es",
      frequency: "daily",
      categoryIds: [
        "inteligencia-artificial",
        "desarrollo-software",
        "ciberseguridad",
      ],
      primaryCategoryId: "inteligencia-artificial",
    });

    expect(result.success).toBe(true);
  });

  it("rechaza menos de 3 categorías", () => {
    const result = onboardingPreferencesInputSchema.safeParse({
      language: "es",
      frequency: "weekly",
      categoryIds: ["datos", "cloud"],
      primaryCategoryId: "datos",
    });

    expect(result.success).toBe(false);
  });

  it("rechaza categorías duplicadas", () => {
    const result = onboardingPreferencesInputSchema.safeParse({
      language: "en",
      frequency: "monthly",
      categoryIds: ["datos", "datos", "cloud"],
      primaryCategoryId: "datos",
    });

    expect(result.success).toBe(false);
  });

  it("rechaza una principal fuera de la selección", () => {
    const result = onboardingPreferencesInputSchema.safeParse({
      language: "es",
      frequency: "daily",
      categoryIds: ["datos", "cloud", "hardware"],
      primaryCategoryId: "movil",
    });

    expect(result.success).toBe(false);
  });

  it("valida la respuesta desconocida del backend", () => {
    const result = onboardingResponseSchema.safeParse({
      isComplete: true,
      completedAt: "2026-12-03T21:55:30Z",
      language: "en",
      frequency: "weekly",
      categoryIds: ["datos", "cloud", "hardware"],
      primaryCategoryId: "datos",
      categories: [],
    });

    expect(result.success).toBe(true);
  });
});
