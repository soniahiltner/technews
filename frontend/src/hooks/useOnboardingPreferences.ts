import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { changeLanguage } from "../i18n";
import {
  onboardingPreferencesService,
  type DigestFrequency,
  type OnboardingResponse,
  type PreferredLanguage,
} from "../services/onboarding-preferences.service";
import { onboardingPreferencesInputSchema } from "../schemas/onboarding";

export const onboardingPreferencesQueryKey = [
  "onboarding-preferences",
] as const;

export function useOnboardingPreferences() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: onboardingPreferencesQueryKey,
    queryFn: ({ signal }) => onboardingPreferencesService.get(signal),
  });

  const [language, setLanguage] = useState<PreferredLanguage>("es");
  const [frequency, setFrequency] = useState<DigestFrequency>("daily");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [primaryCategoryId, setPrimaryCategoryId] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    const data = query.data;
    if (!data) return;

    setLanguage(data.language);
    setFrequency(data.frequency ?? "daily");
    setCategoryIds(data.categoryIds);
    setPrimaryCategoryId(data.primaryCategoryId ?? "");
    void changeLanguage(data.language);
  }, [query.data]);

  const mutation = useMutation({
    mutationFn: onboardingPreferencesService.update,
    onSuccess: async (data, input) => {
      queryClient.setQueryData<OnboardingResponse>(
        onboardingPreferencesQueryKey,
        data,
      );
      await queryClient.invalidateQueries({
        queryKey: onboardingPreferencesQueryKey,
      });
      await changeLanguage(input.language);
    },
  });

  function toggleCategory(categoryId: string) {
    setCategoryIds((current) => {
      if (current.includes(categoryId)) {
        if (primaryCategoryId === categoryId) setPrimaryCategoryId("");
        return current.filter((id) => id !== categoryId);
      }
      if (current.length >= 5) return current;
      return [...current, categoryId];
    });
  }

  async function save() {
    const result = onboardingPreferencesInputSchema.safeParse({
      language,
      frequency,
      categoryIds,
      primaryCategoryId,
    });

    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ??
          "Invalid onboarding preferences.",
      );
      return { ok: false };
    }

    setValidationError("");
    try {
      await mutation.mutateAsync({
        language,
        frequency,
        categoryIds,
        primaryCategoryId,
      });
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  const error =
    validationError ||
    (mutation.error instanceof Error
      ? mutation.error.message
      : query.error instanceof Error
        ? query.error.message
        : "");

  return {
    preferences: query.data ?? null,
    language,
    setLanguage,
    frequency,
    setFrequency,
    categoryIds,
    primaryCategoryId,
    setPrimaryCategoryId,
    toggleCategory,
    isLoading: query.isLoading,
    isSaving: mutation.isPending,
    error,
    save,
  };
}
