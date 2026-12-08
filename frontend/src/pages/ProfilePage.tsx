import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { PreferencesForm } from "../components/PreferencesForm";
import { useOnboardingPreferences } from "../hooks/useOnboardingPreferences";
import { useDeliveryPreferences } from "../hooks/useDeliveryPreferences";
import { DeliveryPreferencesSection } from "../components/DeliveryPreferencesSection";

export function ProfilePage() {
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
  const delivery = useDeliveryPreferences(frequency);

  async function handleSave() {
    await save();
  }

  return (
    <Card className="w-full max-w-5xl">
      <CardHeader>
        <CardTitle>{t("profile")}</CardTitle>
        <CardDescription>{t("profileDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p>{t("loadingLanguage")}</p>
        ) : !preferences ? (
          <p role="alert">{error || t("loadingPreferencesError")}</p>
        ) : (
          <>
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
              submitLabel={t("savePreferences")}
            />
            <DeliveryPreferencesSection
              preferences={delivery.preferences}
              isLoading={delivery.isLoading}
              isSaving={delivery.isSaving}
              error={delivery.error}
              onPause={delivery.pauseUntil}
              onReactivate={delivery.reactivate}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
