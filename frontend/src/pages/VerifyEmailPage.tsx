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
  const isPending = searchParams.get("pending") === "1";
  const error = searchParams.get("error");
  const isSuccess = !isPending && error === null;

  return (
    <AuthCardLayout
      pageTitle={
        isPending
          ? t("verifyPendingTitle")
          : isSuccess
            ? t("verifySuccessTitle")
            : t("verifyFailureTitle")
      }
      cardTitle={
        isPending
          ? t("verifyPendingTitle")
          : isSuccess
            ? t("verifySuccessTitle")
            : t("verifyFailureDescription")
      }
      cardDescription={
        isPending
          ? t("verifyPendingDescription")
          : isSuccess
          ? t("verifySuccessDescription")
          : t("verifyFailureCardDescription")
      }
      health={backendHealth}
      children={null}
      footer={
        <div className="mt-4">
          {isSuccess || isPending ? (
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
