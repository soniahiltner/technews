import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { BackendStatus } from "../components/BackendStatus";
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
    <div className="app-shell">
      <h1>Iniciar sesión</h1>
      <BackendStatus health={backendHealth} />
      <form className="login-form" onSubmit={handleSubmit(handleLogin)} noValidate>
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
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        {errors.password ? <p className="error-message">{errors.password.message}</p> : null}

        <button type="submit" disabled={isSubmitting || backendHealth === "down"}>
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <p>
        ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
      </p>
      {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
    </div>
  );
}
