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
    ? new Date(preferences.nextDeliveryAt).toLocaleString()
    : null;

  return (
    <section className="flex flex-col gap-3 rounded-lg border bg-card p-5">
      <h3 className="font-semibold">{t("deliveryControls")}</h3>
      {preferences?.deliveryStatus &&
        preferences.deliveryStatus !== "active" && (
          <p role="alert">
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
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
