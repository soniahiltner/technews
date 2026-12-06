import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { useTranslation } from "react-i18next";
import type {
  DigestFrequency,
  PreferenceCategory,
  PreferredLanguage,
} from "../services/onboarding-preferences.service";
import { onboardingPreferencesInputSchema } from "../schemas/onboarding";

type PreferencesFormProps = {
  categories: PreferenceCategory[];
  categoryIds: string[];
  primaryCategoryId: string;
  language: PreferredLanguage;
  frequency: DigestFrequency;
  isSaving: boolean;
  error: string;
  onToggleCategory: (categoryId: string) => void;
  onPrimaryCategoryChange: (categoryId: string) => void;
  onLanguageChange: (language: PreferredLanguage) => void;
  onFrequencyChange: (frequency: DigestFrequency) => void;
  onSubmit: () => void;
  submitLabel: string;
};

export function PreferencesForm({
  categories,
  categoryIds,
  primaryCategoryId,
  language,
  frequency,
  isSaving,
  error,
  onToggleCategory,
  onPrimaryCategoryChange,
  onLanguageChange,
  onFrequencyChange,
  onSubmit,
  submitLabel,
}: PreferencesFormProps) {
  const { t } = useTranslation();
  const isValid = onboardingPreferencesInputSchema.safeParse({
    language,
    frequency,
    categoryIds,
    primaryCategoryId,
  }).success;

  function translatedCategoryText(
    category: PreferenceCategory,
    field: "name" | "description",
  ) {
    const key = `category.${category.slug}.${field}`;
    const translated = t(key);
    return translated === key ? category[field] : translated;
  }

  return (
    <form
      className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <section className="flex flex-col gap-3 rounded-lg border bg-card p-5">
        <h3 className="font-semibold">{t("interests")}</h3>
        <p className="text-sm text-muted-foreground">{t("interestsDescription")}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`rounded-lg border p-4 text-left ${
                categoryIds.includes(category.id)
                  ? "border-primary bg-primary/10"
                  : "border-border"
              }`}
              onClick={() => onToggleCategory(category.id)}
              aria-pressed={categoryIds.includes(category.id)}
            >
              <strong>{translatedCategoryText(category, "name")}</strong>
              <span className="mt-1 block text-sm text-muted-foreground">
                {translatedCategoryText(category, "description")}
              </span>
            </button>
          ))}
        </div>
      </section>

      {categoryIds.length > 0 && (
        null
      )}
      <div className="flex flex-col gap-4">
        {categoryIds.length > 0 && (
          <section className="flex flex-col gap-3 rounded-lg border bg-card p-5">
            <h3 className="font-semibold">{t("primaryInterest")}</h3>
            <div className="grid gap-2">
              {categoryIds.map((categoryId) => {
                const category = categories.find((item) => item.id === categoryId);
                if (!category) return null;
                return (
                  <Label key={categoryId} className="flex items-center gap-2 rounded-md border px-3 py-2">
                    <input
                      type="radio"
                      name="primary-category"
                      checked={primaryCategoryId === categoryId}
                      onChange={() => onPrimaryCategoryChange(categoryId)}
                    />
                    {translatedCategoryText(category, "name")}
                  </Label>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-3 rounded-lg border bg-card p-5">
          <h3 className="font-semibold">{t("language")}</h3>
          <div className="flex gap-3">
            <Label className="flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2">
              <input
                type="radio"
                name="language"
                checked={language === "es"}
                onChange={() => onLanguageChange("es")}
              />
              Español
            </Label>
            <Label className="flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2">
              <input
                type="radio"
                name="language"
                checked={language === "en"}
                onChange={() => onLanguageChange("en")}
              />
              English
            </Label>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border bg-card p-5">
          <h3 className="font-semibold">{t("digestFrequency")}</h3>
          <select
            className="rounded-md border border-input bg-card px-3 py-2"
            value={frequency}
            onChange={(event) =>
              onFrequencyChange(event.target.value as DigestFrequency)
            }
          >
            <option value="daily">{t("daily")}</option>
            <option value="weekly">{t("weekly")}</option>
            <option value="monthly">{t("monthly")}</option>
          </select>
        </section>

        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={isSaving || !isValid} className="w-full">
          {isSaving ? t("saving") : submitLabel}
        </Button>
      </div>
    </form>
  );
}
