import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ThemeToggle } from "../theme-toggle";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { onboardingPreferencesQueryKey } from "../../hooks/useOnboardingPreferences";
import { setAuthenticatedSessionActive } from "../../lib/auth-session-state";
import { House } from "lucide-react";

export function ProtectedLayoutActions() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      setAuthenticatedSessionActive(false);
      await queryClient.cancelQueries({
        queryKey: onboardingPreferencesQueryKey,
      });
      queryClient.removeQueries({
        queryKey: onboardingPreferencesQueryKey,
      });
      navigate("/login", { replace: true });
      await authClient.signOut();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="top-nav-actions">
      <ThemeToggle />
      <Button asChild variant="outline" size="icon" title={t("backToHome")}>
        <Link to="/" aria-label={t("backToHome")}>
          <House className="size-4" />
        </Link>
      </Button>
      <Button asChild variant="outline">
        <Link to="/profile">{t("profile")}</Link>
      </Button>
      <Button type="button" onClick={handleLogout} disabled={isLoggingOut}>
        {isLoggingOut ? t("loggingOut") : t("logout")}
      </Button>
    </div>
  );
}
