import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authClient } from "../lib/auth";
import { PreferencesForm } from "../components/PreferencesForm";
import { useOnboardingPreferences } from "../hooks/useOnboardingPreferences";
import { useDeliveryPreferences } from "../hooks/useDeliveryPreferences";
import { DeliveryPreferencesSection } from "../components/DeliveryPreferencesSection";
import { Button } from "../components/ui/button";
import { useAccountDeletion } from "../hooks/useAccountDeletion";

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

  return (
    <div className="settings-page">
      <header className="settings-page-header">
        <h1>{t("profile")}</h1>
        <p>{t("profileDescription")}</p>
      </header>
      <div className="settings-page-content">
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
              onSubmit={() => void save()}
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
        <section className="danger-section">
          <div>
            <h2>{t("deleteAccount")}</h2>
            <p>{t("deleteAccountDescription")}</p>
          </div>
          {!showDeletionConfirmation ? (
            <Button
              type="button"
              variant="destructive"
              onClick={() => setShowDeletionConfirmation(true)}
            >
              {t("deleteAccount")}
            </Button>
          ) : (
            <div className="danger-confirmation">
              <p role="alert">{t("deleteAccountWarning")}</p>
              {accountDeletion.error && (
                <p className="text-destructive" role="alert">
                  {accountDeletion.error}
                </p>
              )}
              <div>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={accountDeletion.isRequesting}
                  onClick={() => void accountDeletion.requestDeletion()}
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
      </div>
    </div>
  );
}
