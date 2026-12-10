import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ThemeToggle } from "../theme-toggle";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { onboardingPreferencesQueryKey } from "../../hooks/useOnboardingPreferences";
import { setAuthenticatedSessionActive } from "../../lib/auth-session-state";
import { ChevronDown, LogOut, UserRound } from "lucide-react";

type ProtectedLayoutActionsProps = {
  userName: string;
};

export function ProtectedLayoutActions({ userName }: ProtectedLayoutActionsProps) {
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
    <div className="product-actions">
      <ThemeToggle />
      <details className="account-menu">
        <summary className="account-menu-trigger" aria-label={t("accountMenu")}>
          <span className="account-avatar" aria-hidden="true">
            {userName.trim().charAt(0).toUpperCase()}
          </span>
          <span className="account-name">{userName}</span>
          <ChevronDown className="size-4 account-chevron" aria-hidden="true" />
        </summary>
        <div className="account-menu-panel">
          <div className="account-menu-mobile-links">
            <Link to="/">{t("home")}</Link>
          </div>
          <Button asChild variant="ghost">
            <Link to="/profile">
              <UserRound className="size-4" aria-hidden="true" />
              {t("profile")}
            </Link>
          </Button>
          <Button type="button" variant="ghost" onClick={handleLogout} disabled={isLoggingOut}>
            <LogOut className="size-4" aria-hidden="true" />
            {isLoggingOut ? t("loggingOut") : t("logout")}
          </Button>
        </div>
      </details>
    </div>
  );
}
