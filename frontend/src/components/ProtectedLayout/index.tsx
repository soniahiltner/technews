import { Navigate, useLocation } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ProtectedLayoutHeader } from "./ProtectedLayoutHeader";
import { ProtectedLayoutMain } from "./ProtectedLayoutMain";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { changeLanguage } from "../../i18n";
import { onboardingPreferencesQueryKey } from "../../hooks/useOnboardingPreferences";
import {
  onboardingPreferencesService,
  type OnboardingResponse,
} from "../../services/onboarding-preferences.service";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedLayoutContent() {
  const { data: session, isPending } = authClient.useSession();
  const { t } = useTranslation();
  const location = useLocation();
  const onboardingQuery = useQuery({
    queryKey: onboardingPreferencesQueryKey,
    queryFn: async ({ signal }): Promise<OnboardingResponse> => {
      return onboardingPreferencesService.get(signal);
    },
    enabled: Boolean(session),
  });

  useEffect(() => {
    if (onboardingQuery.data?.language) {
      void changeLanguage(onboardingQuery.data.language);
    }
  }, [onboardingQuery.data?.language]);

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

export function ProtectedLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ProtectedLayoutContent />
    </QueryClientProvider>
  );
}
