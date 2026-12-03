import { useEffect, useState } from "react";
import { changeLanguage } from "../i18n";

export type PreferredLanguage = "es" | "en";
export type DigestFrequency = "daily" | "weekly" | "monthly";

export type PreferenceCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

type OnboardingResponse = {
  isComplete: boolean;
  completedAt: string | null;
  language: PreferredLanguage;
  frequency: DigestFrequency;
  categoryIds: string[];
  primaryCategoryId: string | null;
  categories: PreferenceCategory[];
};

const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";

export function useOnboardingPreferences() {
  const [preferences, setPreferences] = useState<OnboardingResponse | null>(null);
  const [language, setLanguage] = useState<PreferredLanguage>("es");
  const [frequency, setFrequency] = useState<DigestFrequency>("daily");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [primaryCategoryId, setPrimaryCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`${backendUrl}/api/preferences/onboarding`, {
          credentials: "include",
        });
        if (!response.ok) throw new Error("Could not load preferences.");

        const data = (await response.json()) as OnboardingResponse;
        if (cancelled) return;

        setPreferences(data);
        setLanguage(data.language);
        setFrequency(data.frequency ?? "daily");
        setCategoryIds(data.categoryIds);
        setPrimaryCategoryId(data.primaryCategoryId ?? "");
        await changeLanguage(data.language);
      } catch {
        if (!cancelled) setError("Could not load onboarding preferences.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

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

  function validate() {
    if (categoryIds.length < 3) return "Select at least 3 interests.";
    if (categoryIds.length > 5) return "Select no more than 5 interests.";
    if (!primaryCategoryId || !categoryIds.includes(primaryCategoryId)) {
      return "Select a primary interest.";
    }
    return "";
  }

  async function save() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return { ok: false };
    }

    setIsSaving(true);
    setError("");
    try {
      const response = await fetch(`${backendUrl}/api/preferences/onboarding`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          frequency,
          categoryIds,
          primaryCategoryId,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Could not save preferences.");
      }

      await response.json();
      await changeLanguage(language);
      window.dispatchEvent(new Event("technews:onboarding-completed"));
      setPreferences((current) =>
        current
          ? {
              ...current,
              isComplete: true,
              language,
              frequency,
              categoryIds,
              primaryCategoryId,
            }
          : current,
      );
      return { ok: true };
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save preferences.");
      return { ok: false };
    } finally {
      setIsSaving(false);
    }
  }

  return {
    preferences,
    language,
    setLanguage,
    frequency,
    setFrequency,
    categoryIds,
    primaryCategoryId,
    setPrimaryCategoryId,
    toggleCategory,
    isLoading,
    isSaving,
    error,
    save,
  };
}
