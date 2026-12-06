import { beforeEach, describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
}));

vi.mock("../lib/api", () => ({
  api: {
    get: apiMocks.get,
    put: apiMocks.put,
  },
}));

import { onboardingPreferencesService } from "./onboarding-preferences.service";

describe("onboardingPreferencesService", () => {
  beforeEach(() => {
    apiMocks.get.mockReset();
    apiMocks.put.mockReset();
  });

  it("obtiene las preferencias mediante el cliente compartido", async () => {
    const data = {
      isComplete: false,
      completedAt: null,
      language: "es",
      frequency: "daily",
      categoryIds: [],
      primaryCategoryId: null,
      categories: [],
    };
    apiMocks.get.mockResolvedValue({ data });

    await expect(onboardingPreferencesService.get()).resolves.toEqual(data);
    expect(apiMocks.get).toHaveBeenCalledWith(
      "/api/preferences/onboarding",
      { signal: undefined },
    );
  });

  it("actualiza las preferencias mediante el cliente compartido", async () => {
    const input = {
      language: "en" as const,
      frequency: "weekly" as const,
      categoryIds: [
        "inteligencia-artificial",
        "desarrollo-software",
        "ciberseguridad",
      ],
      primaryCategoryId: "inteligencia-artificial",
    };
    apiMocks.put.mockResolvedValue({
      data: {
        isComplete: true,
        ...input,
        completedAt: "2026-12-03",
        categories: [],
      },
    });

    await onboardingPreferencesService.update(input);

    expect(apiMocks.put).toHaveBeenCalledWith(
      "/api/preferences/onboarding",
      input,
    );
  });

  it("normaliza el error devuelto por el backend", async () => {
    apiMocks.put.mockRejectedValue({
      response: { data: { error: "Select between 3 and 5 interests." } },
    });

    await expect(
      onboardingPreferencesService.update({
        language: "es",
        frequency: "daily",
        categoryIds: ["datos", "cloud", "hardware"],
        primaryCategoryId: "datos",
      }),
    ).rejects.toThrow("Select between 3 and 5 interests.");
  });
});
