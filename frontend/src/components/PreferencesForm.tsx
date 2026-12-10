import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { useTranslation } from "react-i18next";
import type {
  DigestFrequency,
  PreferenceCategory,
  PreferredLanguage,
} from "../services/onboarding-preferences.service";
import { onboardingPreferencesInputSchema } from "../schemas/onboarding";
import "../preferences.css";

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
  variant?: "settings" | "onboarding";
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
  variant = "settings",
}: PreferencesFormProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const isValid = onboardingPreferencesInputSchema.safeParse({
    language,
    frequency,
    categoryIds,
    primaryCategoryId,
  }).success;
  const hasValidInterests =
    categoryIds.length >= 3 &&
    categoryIds.length <= 5 &&
    categoryIds.includes(primaryCategoryId);

  function translatedCategoryText(
    category: PreferenceCategory,
    field: "name" | "description",
  ) {
    const key = `category.${category.slug}.${field}`;
    const translated = t(key);
    return translated === key ? category[field] : translated;
  }

  function renderInterests() {
    return (
      <section className="preference-section preference-interests">
        <div className="preference-section-heading">
          <div>
            <h2>{t("interests")}</h2>
            <p>{t("interestsDescription")}</p>
          </div>
          <span className="interest-count" aria-live="polite">
            {t("interestsSelected", {
              selected: categoryIds.length,
              max: 5,
            })}
          </span>
        </div>
        <div className="interest-options">
          {categories.map((category) => {
            const selected = categoryIds.includes(category.id);
            return (
              <label
                key={category.id}
                className={`interest-option${selected ? " is-selected" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => onToggleCategory(category.id)}
                />
                <span>
                  <strong>{translatedCategoryText(category, "name")}</strong>
                  <small>{translatedCategoryText(category, "description")}</small>
                </span>
                <span className="interest-check" aria-hidden="true">
                  {selected && <Check className="size-3.5" />}
                </span>
              </label>
            );
          })}
        </div>
        {categoryIds.length > 0 && (
          <fieldset className="primary-interest">
            <legend>{t("primaryInterest")}</legend>
            <div className="segmented-options">
              {categoryIds.map((categoryId) => {
                const category = categories.find((item) => item.id === categoryId);
                if (!category) return null;
                return (
                  <Label key={categoryId}>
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
          </fieldset>
        )}
      </section>
    );
  }

  function renderReadingPreferences() {
    return (
      <div className="preference-reading-grid">
        <fieldset className="preference-section">
          <legend>{t("language")}</legend>
          <p>{t("languagePreferenceDescription")}</p>
          <div className="segmented-options">
            <Label>
              <input
                type="radio"
                name="language"
                checked={language === "es"}
                onChange={() => onLanguageChange("es")}
              />
              Español
            </Label>
            <Label>
              <input
                type="radio"
                name="language"
                checked={language === "en"}
                onChange={() => onLanguageChange("en")}
              />
              English
            </Label>
          </div>
        </fieldset>

        <section className="preference-section">
          <h2>{t("digestFrequency")}</h2>
          <p>{t("frequencyDescription")}</p>
          <select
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
      </div>
    );
  }

  function renderReview() {
    const selectedCategories = categories
      .filter((category) => categoryIds.includes(category.id))
      .map((category) => translatedCategoryText(category, "name"));

    return (
      <section className="preference-review">
        <h2>{t("onboardingReviewTitle")}</h2>
        <p>{t("onboardingReviewDescription")}</p>
        <dl>
          <div>
            <dt>{t("interests")}</dt>
            <dd>{selectedCategories.join(", ")}</dd>
          </div>
          <div>
            <dt>{t("language")}</dt>
            <dd>{language === "es" ? "Español" : "English"}</dd>
          </div>
          <div>
            <dt>{t("digestFrequency")}</dt>
            <dd>{t(frequency)}</dd>
          </div>
        </dl>
      </section>
    );
  }

  const content =
    variant === "settings" ? (
      <>
        {renderInterests()}
        {renderReadingPreferences()}
      </>
    ) : step === 0 ? (
      renderInterests()
    ) : step === 1 ? (
      renderReadingPreferences()
    ) : (
      renderReview()
    );

  return (
    <form
      className={`preferences-form preferences-form-${variant}`}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {variant === "onboarding" && (
        <ol className="onboarding-steps" aria-label={t("onboardingProgress")}>
          {[t("interests"), t("readingPreferences"), t("review")].map(
            (label, index) => (
              <li
                key={label}
                className={index === step ? "is-current" : index < step ? "is-complete" : ""}
                aria-current={index === step ? "step" : undefined}
              >
                <span>{index + 1}</span>
                {label}
              </li>
            ),
          )}
        </ol>
      )}

      {content}
      {error && <p className="preference-error" role="alert">{error}</p>}

      <div className="preferences-actions">
        {variant === "onboarding" && step > 0 && (
          <Button type="button" variant="ghost" onClick={() => setStep((value) => value - 1)}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("previous")}
          </Button>
        )}
        {variant === "onboarding" && step < 2 ? (
          <Button
            type="button"
            disabled={step === 0 && !hasValidInterests}
            onClick={() => setStep((value) => value + 1)}
          >
            {t("continue")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" disabled={isSaving || !isValid}>
            {isSaving ? t("saving") : submitLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
