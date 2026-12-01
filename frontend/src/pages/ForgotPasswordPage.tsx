import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthCardLayout } from "../components/AuthCardLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthFormActions";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";

const forgotPasswordSchema = z.object({
  email: z.email("Introduce un email válido."),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordPage() {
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
      setErrorMessage("El backend no está disponible. Inténtalo de nuevo.");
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
      pageTitle="Recuperar contraseña"
      cardTitle="Recuperar contraseña"
      cardDescription="Introduce tu correo y te enviaremos un enlace para cambiarla."
      health={backendHealth}
      footer={
        <AuthFormActions prompt="¿Recordaste tu contraseña?" to="/login" linkLabel="Inicia sesión" />
      }
    >
      {submitted ? (
        <p role="status">
          Si este correo existe en nuestra plataforma, recibirás un enlace para restablecer la contraseña.
        </p>
      ) : (
        <AuthForm
          onSubmit={handleSubmit(handleRequest)}
          isSubmitting={isSubmitting}
          isBackendDown={backendHealth === "down"}
          submitText="Enviar enlace"
          submittingText="Enviando..."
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
