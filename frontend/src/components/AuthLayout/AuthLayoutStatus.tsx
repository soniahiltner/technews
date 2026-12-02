import type { BackendHealth } from "../../hooks/useBackendHealth";
import { BackendStatus } from "../BackendStatus";

type AuthLayoutStatusProps = {
  health: BackendHealth;
};

export function AuthLayoutStatus({ health }: AuthLayoutStatusProps) {
  return <BackendStatus health={health} />;
}
