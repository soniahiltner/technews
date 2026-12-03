import { Navigate } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ProtectedLayoutHeader } from "./ProtectedLayoutHeader";
import { ProtectedLayoutMain } from "./ProtectedLayoutMain";
import { useLanguagePreference } from "../../hooks/useLanguagePreference";
import { useTranslation } from "react-i18next";

export function ProtectedLayout() {
  const { data: session, isPending } = authClient.useSession();
  useLanguagePreference();
  const { t } = useTranslation();

  if (isPending) {
    return <p>{t("loadingSession")}</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const userName = session.user.name ?? session.user.email ?? t("userFallback");

  return (
    <div className="app-shell">
      <ProtectedLayoutHeader userName={userName} />
      <ProtectedLayoutMain />
    </div>
  );
}
