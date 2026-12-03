import { api } from "../lib/api";

export type PreferredLanguage = "es" | "en";
export type DigestFrequency = "daily" | "weekly" | "monthly";

export type PreferenceCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type OnboardingResponse = {
  isComplete: boolean;
  completedAt: string | null;
  language: PreferredLanguage;
  frequency: DigestFrequency;
  categoryIds: string[];
  primaryCategoryId: string | null;
  categories: PreferenceCategory[];
};

export type OnboardingPreferencesInput = {
  language: PreferredLanguage;
  frequency: DigestFrequency;
  categoryIds: string[];
  primaryCategoryId: string;
};

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as { response?: { data?: { error?: unknown } } }
    ).response;
    if (typeof response?.data?.error === "string") {
      return response.data.error;
    }
  }
  return fallback;
}

export const onboardingPreferencesService = {
  async get(): Promise<OnboardingResponse> {
    try {
      const response = await api.get<OnboardingResponse>(
        "/api/preferences/onboarding",
      );
      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Could not load onboarding preferences."),
      );
    }
  },

  async update(
    input: OnboardingPreferencesInput,
  ): Promise<OnboardingResponse> {
    try {
      const response = await api.put<OnboardingResponse>(
        "/api/preferences/onboarding",
        input,
      );
      return response.data;
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Could not save onboarding preferences."),
      );
    }
  },
};
