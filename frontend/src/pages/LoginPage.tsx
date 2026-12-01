import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { AuthCardLayout } from "../components/AuthCardLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthFormActions";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";

const loginSchema = z.object({
  email: z.email("Introduce un email válido."),
  password: z
    .string()
    .min(1, "La contraseña es obligatoria.")
    .min(8, "La contraseña debe tener al menos 8 caracteres."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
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
    return <p>Cargando sesión...</p>;
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleLogin(values: LoginFormValues) {
    setErrorMessage("");

    if (backendHealth === "down") {
      setErrorMessage("El backend no está disponible. Inicia el servidor e inténtalo de nuevo.");
      return;
    }

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setErrorMessage(error.message ?? "No se pudo iniciar sesión.");
      return;
    }

    navigate("/", { replace: true });
  }

  return (
    <AuthCardLayout
      pageTitle="Iniciar sesión"
      cardTitle="Iniciar sesión"
      cardDescription="Accede para continuar en TechNews."
      health={backendHealth}
      footer={
        <>
          <AuthFormActions
            prompt="¿Olvidaste tu contraseña?"
            to="/forgot-password"
            linkLabel="Recuperarla"
          />
          <AuthFormActions prompt="¿No tienes cuenta?" to="/register" linkLabel="Regístrate" />
        </>
      }
    >
      <AuthForm
        onSubmit={handleSubmit(handleLogin)}
        isSubmitting={isSubmitting}
        isBackendDown={backendHealth === "down"}
        submitText="Entrar"
        submittingText="Entrando..."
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
          <Label htmlFor="password">Contraseña</Label>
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
