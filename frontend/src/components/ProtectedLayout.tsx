import { useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";

export function ProtectedLayout() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (isPending) {
    return <p>Cargando sesión...</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const userName = session.user.name ?? session.user.email ?? "Usuario";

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
      <nav className="top-nav" aria-label="Navegación principal">
        <span>Hola, {userName}</span>
        <div className="top-nav-actions">
          <ThemeToggle />
          <Button type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
          </Button>
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
