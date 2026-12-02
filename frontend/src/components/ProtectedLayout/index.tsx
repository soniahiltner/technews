import { Navigate } from "react-router-dom";
import { authClient } from "../../lib/auth";
import { ProtectedLayoutHeader } from "./ProtectedLayoutHeader";
import { ProtectedLayoutMain } from "./ProtectedLayoutMain";

export function ProtectedLayout() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <p>Cargando sesión...</p>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const userName = session.user.name ?? session.user.email ?? "Usuario";

  return (
    <div className="app-shell">
      <ProtectedLayoutHeader userName={userName} />
      <ProtectedLayoutMain />
    </div>
  );
}
