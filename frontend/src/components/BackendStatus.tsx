import type { BackendHealth } from "../hooks/useBackendHealth";
import { cn } from "../lib/utils";
import { useTranslation } from "react-i18next";

type BackendStatusProps = {
  health: BackendHealth;
};

export function BackendStatus({ health }: BackendStatusProps) {
  const { t } = useTranslation();
  const message =
    health === "up"
      ? t("backendUp")
      : health === "checking"
        ? t("backendChecking")
        : t("backendDown");

  return (
    <p
      className={cn(
        "inline-flex items-center rounded-md border px-3 py-2 text-sm font-medium",
        health === "up" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        health === "checking" && "border-primary/30 bg-primary/10 text-primary",
        health === "down" && "border-destructive/30 bg-destructive/10 text-destructive",
      )}
    >
      {message}
    </p>
  );
}
