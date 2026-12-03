import { Navigate, useLocation } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ProtectedLayoutHeader } from "./ProtectedLayoutHeader";
import { ProtectedLayoutMain } from "./ProtectedLayoutMain";
import { useLanguagePreference } from "../../hooks/useLanguagePreference";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { onboardingPreferencesQueryKey, type OnboardingResponse } from "../../hooks/useOnboardingPreferences";

export function ProtectedLayout() {
  const { data: session, isPending } = authClient.useSession();
  useLanguagePreference();
  const { t } = useTranslation();
  const location = useLocation();
  const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";
  const onboardingQuery = useQuery({
    queryKey: onboardingPreferencesQueryKey,
    queryFn: async (): Promise<OnboardingResponse> => {
      const response = await fetch(`${backendUrl}/api/preferences/onboarding`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Could not load onboarding.");
      return (await response.json()) as OnboardingResponse;
    },
    enabled: Boolean(session),
  });

  if (isPending) {
    return <p>{t("loadingSession")}</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (onboardingQuery.isLoading) {
    return <p>{t("loadingPreferences")}</p>;
  }

  if (onboardingQuery.data?.isComplete === false && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  if (onboardingQuery.data?.isComplete === true && location.pathname === "/onboarding") {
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
