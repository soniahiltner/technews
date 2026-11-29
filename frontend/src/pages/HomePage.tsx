import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackendStatus } from "../components/BackendStatus";
import { useBackendHealth } from "../hooks/useBackendHealth";
import { authClient } from "../lib/auth";

export function HomePage() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const backendHealth = useBackendHealth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const userName = session?.user.name ?? session?.user.email ?? "Usuario";

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await authClient.signOut();
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <span>Hola, {userName}</span>
        <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
          {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
        </button>
      </nav>
      <h1>TechNews</h1>
      <p>Has iniciado sesión correctamente.</p>
      <BackendStatus health={backendHealth} />
    </div>
  );
}
