import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { AuthCardLayout } from "../components/AuthLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthActions";
import { Button } from "../components/ui/button";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";
import { useTranslation } from "react-i18next";

type ResetPasswordFormValues = { password: string; confirmPassword: string };

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const resetPasswordSchema = z
    .object({
      password: z
        .string()
        .min(1, t("passwordRequired"))
        .min(8, t("passwordMin")),
      confirmPassword: z.string().min(1, t("confirmPasswordRequired")),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: t("passwordsMismatch"),
      path: ["confirmPassword"],
    });
  const [searchParams] = useSearchParams();
  const backendHealth = useBackendHealth();
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const token = searchParams.get("token");
  const invalidToken = searchParams.get("error") !== null || !token;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function handleReset(values: ResetPasswordFormValues) {
    setErrorMessage("");

    if (!token) {
      setErrorMessage(t("resetInvalidDescription"));
      return;
    }

    if (backendHealth === "down") {
      setErrorMessage(t("backendDownAction"));
      return;
    }

    const { error } = await authClient.resetPassword({
      newPassword: values.password,
      token,
    });

    if (error) {
      setErrorMessage(t("resetInvalidDescription"));
      return;
    }

    setSuccess(true);
  }

  if (invalidToken && !success) {
    return (
      <AuthCardLayout
        pageTitle={t("resetInvalidTitle")}
        cardTitle={t("resetInvalidTitle")}
        cardDescription={t("resetInvalidDescription")}
        health={backendHealth}
        children={null}
        footer={
          <AuthFormActions
            prompt={t("requestAnotherLink")}
            to="/forgot-password"
            linkLabel={t("forgotPasswordTitle")}
          />
        }
      />
    );
  }

  if (success) {
    return (
      <AuthCardLayout
        pageTitle={t("resetSuccessTitle")}
        cardTitle={t("resetSuccessTitle")}
        cardDescription={t("resetSuccessDescription")}
        health={backendHealth}
        children={null}
        footer={
          <div className="mt-4">
            <Button asChild>
              <Link to="/login">{t("loginTitle")}</Link>
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <AuthCardLayout
      pageTitle={t("resetNewPasswordTitle")}
      cardTitle={t("resetNewPasswordCard")}
      cardDescription={t("resetNewPasswordDescription")}
      health={backendHealth}
      footer={
        <AuthFormActions prompt={t("rememberPassword")} to="/login" linkLabel={t("loginLink")} />
      }
    >
      <AuthForm
        onSubmit={handleSubmit(handleReset)}
        isSubmitting={isSubmitting}
        isBackendDown={backendHealth === "down"}
        submitText={t("resetChangePassword")}
        submittingText={t("resetChanging")}
      >
        <FormField>
          <Label htmlFor="password">{t("resetNewPasswordTitle")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <FormMessage message={errors.password?.message} />
        </FormField>
        <FormField>
          <Label htmlFor="confirmPassword">{t("resetConfirmPassword")}</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          <FormMessage message={errors.confirmPassword?.message} />
        </FormField>
      </AuthForm>
      <FormMessage className="mt-3" message={errorMessage} />
    </AuthCardLayout>
  );
}
