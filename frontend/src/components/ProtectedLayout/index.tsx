import { Navigate, useLocation } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ProtectedLayoutHeader } from "./ProtectedLayoutHeader";
import { ProtectedLayoutMain } from "./ProtectedLayoutMain";
import { useLanguagePreference } from "../../hooks/useLanguagePreference";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";

export function ProtectedLayout() {
  const { data: session, isPending } = authClient.useSession();
  useLanguagePreference();
  const { t } = useTranslation();
  const location = useLocation();
  const [isOnboardingLoading, setIsOnboardingLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!session) {
      setIsOnboardingLoading(false);
      return;
    }

    async function loadOnboarding() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001"}/api/preferences/onboarding`,
          { credentials: "include" },
        );
        if (!response.ok) throw new Error("Could not load onboarding.");
        const data = (await response.json()) as { isComplete: boolean };
        if (!cancelled) setIsOnboardingComplete(data.isComplete);
      } catch {
        if (!cancelled) setIsOnboardingComplete(false);
      } finally {
        if (!cancelled) setIsOnboardingLoading(false);
      }
    }

    void loadOnboarding();
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    function handleOnboardingCompleted() {
      setIsOnboardingComplete(true);
      setIsOnboardingLoading(false);
    }

    window.addEventListener("technews:onboarding-completed", handleOnboardingCompleted);
    return () => {
      window.removeEventListener(
        "technews:onboarding-completed",
        handleOnboardingCompleted,
      );
    };
  }, []);

  if (isPending) {
    return <p>{t("loadingSession")}</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (isOnboardingLoading) {
    return <p>{t("loadingPreferences")}</p>;
  }

  if (!isOnboardingComplete && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  if (isOnboardingComplete && location.pathname === "/onboarding") {
    return <Navigate to="/" replace />;
  }

  const userName = session.user.name ?? session.user.email ?? t("userFallback");

  return (
    <div className="app-shell">
      <ProtectedLayoutHeader userName={userName} />
      <ProtectedLayoutMain />
    </div>
  );
}
