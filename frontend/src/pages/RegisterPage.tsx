import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { AuthCardLayout } from "../components/AuthLayout";
import { AuthForm } from "../components/AuthForm";
import { AuthFormActions } from "../components/AuthActions";
import { FormField, FormMessage } from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .min(2, "El nombre debe tener al menos 2 caracteres."),
  email: z.email("Introduce un email válido."),
  password: z
    .string()
    .min(1, "La contraseña es obligatoria.")
    .min(8, "La contraseña debe tener al menos 8 caracteres."),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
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
    return <p>Cargando sesión...</p>;
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleRegister(values: RegisterFormValues) {
    setErrorMessage("");

    if (backendHealth === "down") {
      setErrorMessage("El backend no está disponible. Inicia el servidor e inténtalo de nuevo.");
      return;
    }

    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: `${window.location.origin}/verify-email`,
    });

    if (error) {
      setErrorMessage(error.message ?? "No se pudo completar el registro.");
      return;
    }

    navigate("/profile?setup=language", { replace: true });
  }

  return (
    <AuthCardLayout
      pageTitle="Crear cuenta"
      cardTitle="Crear cuenta"
      cardDescription="Regístrate para empezar a usar TechNews."
      health={backendHealth}
      footer={<AuthFormActions prompt="¿Ya tienes cuenta?" to="/login" linkLabel="Inicia sesión" />}
    >
      <AuthForm
        onSubmit={handleSubmit(handleRegister)}
        isSubmitting={isSubmitting}
        isBackendDown={backendHealth === "down"}
        submitText="Crear cuenta"
        submittingText="Registrando..."
      >
        <FormField>
          <Label htmlFor="name">Nombre</Label>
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
          <Label htmlFor="password">Contraseña</Label>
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
