import { api } from "../lib/api";
import { isAuthenticatedSessionActive } from "../lib/auth-session-state";
import {
  onboardingPreferencesInputSchema,
  onboardingResponseSchema,
  type OnboardingPreferencesInput,
  type OnboardingResponse,
} from "../schemas/onboarding";

export type {
  DigestFrequency,
  OnboardingPreferencesInput,
  OnboardingResponse,
  PreferredLanguage,
  PreferenceCategory,
} from "../schemas/onboarding";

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
  async get(signal?: AbortSignal): Promise<OnboardingResponse> {
    if (!isAuthenticatedSessionActive()) {
      throw new Error("Authenticated session ended.");
    }
    try {
      const response = await api.get<OnboardingResponse>(
        "/api/preferences/onboarding",
        { signal },
      );
      return onboardingResponseSchema.parse(response.data);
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
      const parsedInput =
        onboardingPreferencesInputSchema.parse(input);
      const response = await api.put<OnboardingResponse>(
        "/api/preferences/onboarding",
        parsedInput,
      );
      return onboardingResponseSchema.parse(response.data);
    } catch (error) {
      throw new Error(
        getErrorMessage(error, "Could not save onboarding preferences."),
      );
    }
  },
};
