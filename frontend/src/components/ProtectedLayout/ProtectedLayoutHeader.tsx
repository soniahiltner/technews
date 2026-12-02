import { ProtectedLayoutActions } from "./ProtectedLayoutActions";

type ProtectedLayoutHeaderProps = {
  userName: string;
};

export function ProtectedLayoutHeader({ userName }: ProtectedLayoutHeaderProps) {
  return (
    <nav className="top-nav" aria-label="Navegación principal">
      <span>Hola, {userName}</span>
      <ProtectedLayoutActions />
    </nav>
  );
}
