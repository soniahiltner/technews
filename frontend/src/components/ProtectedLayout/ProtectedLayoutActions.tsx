import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ThemeToggle } from "../theme-toggle";
import { Button } from "../ui/button";

export function ProtectedLayoutActions() {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
    <div className="top-nav-actions">
      <ThemeToggle />
      <Button type="button" onClick={handleLogout} disabled={isLoggingOut}>
        {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
      </Button>
    </div>
  );
}
