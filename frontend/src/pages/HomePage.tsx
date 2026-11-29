import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BackendStatus } from "../components/BackendStatus";
import { ThemeToggle } from "../components/theme-toggle";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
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
        <div className="top-nav-actions">
          <ThemeToggle />
          <Button type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
          </Button>
        </div>
      </nav>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>TechNews</CardTitle>
          <CardDescription>Has iniciado sesión correctamente.</CardDescription>
        </CardHeader>
        <CardContent>
          <BackendStatus health={backendHealth} />
        </CardContent>
      </Card>
    </div>
  );
}
