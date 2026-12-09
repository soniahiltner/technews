import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { PreferencesForm } from "../components/PreferencesForm";
import { useOnboardingPreferences } from "../hooks/useOnboardingPreferences";
import { useDeliveryPreferences } from "../hooks/useDeliveryPreferences";
import { DeliveryPreferencesSection } from "../components/DeliveryPreferencesSection";
import { Button } from "../components/ui/button";
import { useAccountDeletion } from "../hooks/useAccountDeletion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";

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
  const accountDeletion = useAccountDeletion();
  const [showDeletionConfirmation, setShowDeletionConfirmation] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!accountDeletion.status?.deleted) return;
    void authClient.signOut().finally(() => navigate("/login", { replace: true }));
  }, [accountDeletion.status?.deleted, navigate]);

  async function handleSave() {
    await save();
  }

  async function handleDeleteAccount() {
    await accountDeletion.requestDeletion();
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
            <section className="mt-6 flex flex-col gap-3 rounded-lg border border-destructive/40 p-5">
              <h3 className="font-semibold">{t("deleteAccount")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("deleteAccountDescription")}
              </p>
              {!showDeletionConfirmation ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setShowDeletionConfirmation(true)}
                >
                  {t("deleteAccount")}
                </Button>
              ) : (
                <div className="flex flex-col gap-3">
                  <p className="text-sm font-medium" role="alert">
                    {t("deleteAccountWarning")}
                  </p>
                  {accountDeletion.error && (
                    <p className="text-sm text-destructive" role="alert">
                      {accountDeletion.error}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={accountDeletion.isRequesting}
                      onClick={() => void handleDeleteAccount()}
                    >
                      {accountDeletion.isRequesting
                        ? t("deletingAccount")
                        : t("deleteAccountConfirm")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowDeletionConfirmation(false)}
                    >
                      {t("cancel")}
                    </Button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </CardContent>
    </Card>
  );
}
