import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { BackendStatus } from "../components/BackendStatus";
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
    });

    if (error) {
      setErrorMessage(error.message ?? "No se pudo completar el registro.");
      return;
    }

    navigate("/", { replace: true });
  }

  return (
    <div className="app-shell">
      <h1>Crear cuenta</h1>
      <BackendStatus health={backendHealth} />
      <form className="login-form" onSubmit={handleSubmit(handleRegister)} noValidate>
        <label htmlFor="name">Nombre</label>
        <input
          id="name"
          type="text"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
        {errors.name ? <p className="error-message">{errors.name.message}</p> : null}

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        {errors.email ? <p className="error-message">{errors.email.message}</p> : null}

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        {errors.password ? <p className="error-message">{errors.password.message}</p> : null}

        <button type="submit" disabled={isSubmitting || backendHealth === "down"}>
          {isSubmitting ? "Registrando..." : "Crear cuenta"}
        </button>
      </form>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
      {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
    </div>
  );
}
