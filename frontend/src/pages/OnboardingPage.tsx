import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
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
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{t("onboardingTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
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
          />
        )}
      </CardContent>
    </Card>
  );
}
