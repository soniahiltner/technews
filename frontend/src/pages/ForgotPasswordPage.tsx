import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createEmailSchema } from "../schemas/auth";
import { AuthCardLayout } from "../components/AuthLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthActions";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";
import { useTranslation } from "react-i18next";

type ForgotPasswordFormValues = { email: string };

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const forgotPasswordSchema = z.object({
    email: createEmailSchema(t("emailInvalid")),
  });
  const backendHealth = useBackendHealth();
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function handleRequest(values: ForgotPasswordFormValues) {
    setErrorMessage("");
    setSubmitted(false);

    if (backendHealth === "down") {
      setErrorMessage(t("backendDownAction"));
      return;
    }

    await authClient.requestPasswordReset({
      email: values.email,
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setSubmitted(true);
  }

  return (
    <AuthCardLayout
      pageTitle={t("forgotPasswordTitle")}
      cardTitle={t("forgotPasswordTitle")}
      cardDescription={t("forgotPasswordDescription")}
      health={backendHealth}
      footer={
        <AuthFormActions prompt={t("rememberPassword")} to="/login" linkLabel={t("loginLink")} />
      }
    >
      {submitted ? (
        <p role="status">
          {t("resetEmailSent")}
        </p>
      ) : (
        <AuthForm
          onSubmit={handleSubmit(handleRequest)}
          isSubmitting={isSubmitting}
          isBackendDown={backendHealth === "down"}
          submitText={t("sendLink")}
          submittingText={t("sending")}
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
        </AuthForm>
      )}
      <FormMessage className="mt-3" message={errorMessage} />
    </AuthCardLayout>
  );
}
