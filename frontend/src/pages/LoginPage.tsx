import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { BackendStatus } from "../components/BackendStatus";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";

export function LoginPage() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const backendHealth = useBackendHealth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isPending) {
    return <p>Cargando sesión...</p>;
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (backendHealth === "down") {
      setErrorMessage("El backend no está disponible. Inicia el servidor e inténtalo de nuevo.");
      return;
    }

    setIsSubmitting(true);

    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message ?? "No se pudo iniciar sesión.");
      setIsSubmitting(false);
      return;
    }

    navigate("/", { replace: true });
  }

  return (
    <div className="app-shell">
      <h1>Iniciar sesión</h1>
      <BackendStatus health={backendHealth} />
      <form className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit" disabled={isSubmitting || backendHealth === "down"}>
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
      </form>
      {errorMessage ? <p className="error-message">{errorMessage}</p> : null}
    </div>
  );
}
