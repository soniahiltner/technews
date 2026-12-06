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
  createRegisterSchema,
  type RegisterFormValues,
} from "../schemas/auth";
import { setAuthenticatedSessionActive } from "../lib/auth-session-state";

export function RegisterPage() {
  const { t } = useTranslation();
  const registerSchema = createRegisterSchema({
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
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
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

  async function handleRegister(values: RegisterFormValues) {
    setErrorMessage("");

    if (backendHealth === "down") {
      setErrorMessage(t("backendDownAction"));
      return;
    }

    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: `${window.location.origin}/verify-email`,
    });

    if (error) {
      setErrorMessage(error.message ?? t("registerError"));
      return;
    }

    setAuthenticatedSessionActive(true);
    navigate("/onboarding", { replace: true });
  }

  return (
    <AuthCardLayout
      pageTitle={t("registerTitle")}
      cardTitle={t("registerTitle")}
      cardDescription={t("registerDescription")}
      health={backendHealth}
      footer={<AuthFormActions prompt={t("alreadyAccount")} to="/login" linkLabel={t("loginLink")} />}
    >
      <AuthForm
        onSubmit={handleSubmit(handleRegister)}
        isSubmitting={isSubmitting}
        isBackendDown={backendHealth === "down"}
        submitText={t("registerSubmit")}
        submittingText={t("registering")}
      >
        <FormField>
          <Label htmlFor="name">{t("name")}</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FormMessage message={errors.name?.message} />
        </FormField>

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
            autoComplete="new-password"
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
