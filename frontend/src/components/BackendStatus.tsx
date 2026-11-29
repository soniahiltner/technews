import type { BackendHealth } from "../hooks/useBackendHealth";

type BackendStatusProps = {
  health: BackendHealth;
};

export function BackendStatus({ health }: BackendStatusProps) {
  if (health === "up") {
    return <p className="status-message status-ok">Backend disponible</p>;
  }

  if (health === "checking") {
    return <p className="status-message status-checking">Comprobando backend...</p>;
  }

  return (
    <p className="status-message status-error">
      Backend no disponible. Verifica que el servidor backend esté arrancado.
    </p>
  );
}
