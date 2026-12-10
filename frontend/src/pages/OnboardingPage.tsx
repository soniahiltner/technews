import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PreferencesForm } from "../components/PreferencesForm";
import { useOnboardingPreferences } from "../hooks/useOnboardingPreferences";

export function OnboardingPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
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
  } = useOnboardingPreferences();

  async function handleSave() {
    const result = await save();
    if (result.ok) navigate("/", { replace: true });
  }

  return (
    <div className="settings-page onboarding-page">
      <header className="settings-page-header">
        <h1>{t("onboardingTitle")}</h1>
        <p>{t("onboardingDescription")}</p>
      </header>
      <div className="settings-page-content">
        {isLoading ? (
          <p>{t("loadingPreferences")}</p>
        ) : !preferences ? (
          <p role="alert">{error || t("loadingPreferencesError")}</p>
        ) : (
          <PreferencesForm
            categories={preferences.categories}
            categoryIds={categoryIds}
            primaryCategoryId={primaryCategoryId}
            language={language}
            frequency={frequency}
            isSaving={isSaving}
            error={error}
            onToggleCategory={toggleCategory}
            onPrimaryCategoryChange={setPrimaryCategoryId}
            onLanguageChange={setLanguage}
            onFrequencyChange={setFrequency}
            onSubmit={() => void handleSave()}
            submitLabel={t("completeOnboarding")}
            variant="onboarding"
          />
        )}
      </div>
    </div>
  );
}
