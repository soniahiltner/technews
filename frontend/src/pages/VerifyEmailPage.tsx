import { Link, useSearchParams } from "react-router-dom";
import { AuthCardLayout } from "../components/AuthLayout";
import { AuthFormActions } from "../components/AuthActions";
import { Button } from "../components/ui/button";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { useTranslation } from "react-i18next";

export function VerifyEmailPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const backendHealth = useBackendHealth();
  const error = searchParams.get("error");
  const isSuccess = error === null;

  return (
    <AuthCardLayout
      pageTitle={isSuccess ? t("verifySuccessTitle") : t("verifyFailureTitle")}
      cardTitle={isSuccess ? t("verifySuccessTitle") : t("verifyFailureDescription")}
      cardDescription={
        isSuccess
          ? t("verifySuccessDescription")
          : t("verifyFailureCardDescription")
      }
      health={backendHealth}
      children={null}
      footer={
        <div className="mt-4">
          {isSuccess ? (
            <Button asChild>
              <Link to="/login">{t("loginTitle")}</Link>
            </Button>
          ) : (
            <AuthFormActions
              prompt={t("verifyNeedAccess")}
              linkLabel={t("verifyGoLogin")}
              to="/login"
            />
          )}
        </div>
      }
    />
  );
}
