import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthCardLayout } from "../components/AuthLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthActions";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";
import { useTranslation } from "react-i18next";
import {
  createLoginSchema,
  type LoginFormValues,
} from "../schemas/auth";
import { setAuthenticatedSessionActive } from "../lib/auth-session-state";

export function LoginPage() {
  const { t } = useTranslation();
  const loginSchema = createLoginSchema({
    emailInvalid: t("emailInvalid"),
    passwordRequired: t("passwordRequired"),
    passwordMin: t("passwordMin"),
    nameRequired: t("nameRequired"),
    nameMin: t("nameMin"),
    confirmPasswordRequired: t("confirmPasswordRequired"),
    passwordsMismatch: t("passwordsMismatch"),
  });
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const backendHealth = useBackendHealth();
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  if (isPending) {
    return <p>{t("loadingSession")}</p>;
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleLogin(values: LoginFormValues) {
    setErrorMessage("");

    if (backendHealth === "down") {
      setErrorMessage(t("backendDownAction"));
      return;
    }

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setErrorMessage(error.message ?? t("loginError"));
      return;
    }

    setAuthenticatedSessionActive(true);
    navigate("/", { replace: true });
  }

  return (
    <AuthCardLayout
      pageTitle={t("loginTitle")}
      cardTitle={t("loginTitle")}
      cardDescription={t("loginDescription")}
      health={backendHealth}
      footer={
        <>
          <AuthFormActions
            prompt={t("forgotPasswordPrompt")}
            to="/forgot-password"
            linkLabel={t("recoverIt")}
          />
          <AuthFormActions prompt={t("noAccount")} to="/register" linkLabel={t("registerLink")} />
        </>
      }
    >
      <AuthForm
        onSubmit={handleSubmit(handleLogin)}
        isSubmitting={isSubmitting}
        isBackendDown={backendHealth === "down"}
        submitText={t("loginSubmit")}
        submittingText={t("loggingIn")}
      >
        <FormField>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          <FormMessage message={errors.email?.message} />
        </FormField>

        <FormField>
          <Label htmlFor="password">{t("password")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <FormMessage message={errors.password?.message} />
        </FormField>
      </AuthForm>
      <FormMessage className="mt-3" message={errorMessage} />
    </AuthCardLayout>
  );
}
