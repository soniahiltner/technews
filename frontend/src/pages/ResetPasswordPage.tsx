import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { AuthCardLayout } from "../components/AuthCardLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthFormActions";
import { Button } from "../components/ui/button";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "La contraseña es obligatoria.")
      .min(8, "La contraseña debe tener al menos 8 caracteres."),
    confirmPassword: z.string().min(1, "Confirma la contraseña."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordPage() {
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
      setErrorMessage("El enlace no está disponible.");
      return;
    }

    if (backendHealth === "down") {
      setErrorMessage("El backend no está disponible. Inténtalo de nuevo.");
      return;
    }

    const { error } = await authClient.resetPassword({
      newPassword: values.password,
      token,
    });

    if (error) {
      setErrorMessage("El enlace no es válido, ya fue utilizado o ha caducado.");
      return;
    }

    setSuccess(true);
  }

  if (invalidToken && !success) {
    return (
      <AuthCardLayout
        pageTitle="Enlace no disponible"
        cardTitle="El enlace no está disponible"
        cardDescription="El enlace no es válido, ya fue utilizado o ha caducado."
        health={backendHealth}
        children={null}
        footer={
          <AuthFormActions
            prompt="Solicita otro enlace desde"
            to="/forgot-password"
            linkLabel="Recuperar contraseña"
          />
        }
      />
    );
  }

  if (success) {
    return (
      <AuthCardLayout
        pageTitle="Contraseña actualizada"
        cardTitle="Contraseña actualizada"
        cardDescription="Ya puedes iniciar sesión con tu nueva contraseña."
        health={backendHealth}
        children={null}
        footer={
          <div className="mt-4">
            <Button asChild>
              <Link to="/login">Iniciar sesión</Link>
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <AuthCardLayout
      pageTitle="Nueva contraseña"
      cardTitle="Establecer nueva contraseña"
      cardDescription="Introduce una contraseña segura para tu cuenta."
      health={backendHealth}
      footer={
        <AuthFormActions prompt="¿Recordaste tu contraseña?" to="/login" linkLabel="Inicia sesión" />
      }
    >
      <AuthForm
        onSubmit={handleSubmit(handleReset)}
        isSubmitting={isSubmitting}
        isBackendDown={backendHealth === "down"}
        submitText="Cambiar contraseña"
        submittingText="Cambiando..."
      >
        <FormField>
          <Label htmlFor="password">Nueva contraseña</Label>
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
          <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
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
