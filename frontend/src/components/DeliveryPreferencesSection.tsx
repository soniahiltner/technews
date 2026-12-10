import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "./ui/button";
import type { DeliveryPreferences } from "../schemas/delivery-preferences";

type DeliveryPreferencesSectionProps = {
  preferences: DeliveryPreferences | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string;
  onPause: (value: string) => Promise<void>;
  onReactivate: () => Promise<void>;
};

export function DeliveryPreferencesSection({
  preferences,
  isLoading,
  isSaving,
  error,
  onPause,
  onReactivate,
}: DeliveryPreferencesSectionProps) {
  const { t } = useTranslation();
  const [pauseDate, setPauseDate] = useState("");

  if (isLoading) {
    return <p>{t("loadingPreferences")}</p>;
  }

  const nextDelivery = preferences?.nextDeliveryAt
    ? new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Europe/Madrid",
      }).format(new Date(preferences.nextDeliveryAt))
    : null;

  return (
    <section className="preference-section delivery-preferences">
      <div className="preference-section-heading">
        <div>
          <h2>{t("deliveryControls")}</h2>
          <p>{t("deliveryControlsDescription")}</p>
        </div>
        <span className="delivery-schedule">{t("deliverySchedule")}</span>
      </div>
      {preferences?.deliveryStatus &&
        preferences.deliveryStatus !== "active" && (
          <p className="delivery-alert" role="alert">
            {t(`deliveryStatus.${preferences.deliveryStatus}`)}
            {preferences.deliveryStatus === "temporaryBounced" &&
              preferences.deliveryRetryAfter &&
              ` ${new Date(preferences.deliveryRetryAfter).toLocaleString()}`}
          </p>
        )}
      {preferences?.isPaused ? (
        <p>{t("pausedDelivery")}</p>
      ) : (
        <p>
          {t("nextDelivery")}:{" "}
          {nextDelivery ?? t("noScheduledDelivery")}
        </p>
      )}
      {preferences?.isPaused ? (
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={() => void onReactivate()}
        >
          {t("reactivateDigest")}
        </Button>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1">
            {t("pauseUntil")}
            <input
              className="rounded-md border border-input bg-card px-3 py-2"
              type="datetime-local"
              value={pauseDate}
              onChange={(event) => setPauseDate(event.target.value)}
            />
          </label>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving || !pauseDate}
            onClick={() => void onPause(pauseDate)}
          >
            {t("pauseDigest")}
          </Button>
        </div>
      )}
      {error && <p className="preference-error" role="alert">{error}</p>}
    </section>
  );
}
