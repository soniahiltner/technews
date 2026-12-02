import type { ReactNode } from "react";
import type { BackendHealth } from "../../hooks/useBackendHealth";
import { AuthLayoutCard } from "./AuthLayoutCard";
import { AuthLayoutHeader } from "./AuthLayoutHeader";
import { AuthLayoutStatus } from "./AuthLayoutStatus";

type AuthCardLayoutProps = {
  pageTitle: string;
  cardTitle: string;
  cardDescription: string;
  health: BackendHealth;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCardLayout({
  pageTitle,
  cardTitle,
  cardDescription,
  health,
  children,
  footer,
}: AuthCardLayoutProps) {
  return (
    <div className="app-shell">
      <AuthLayoutHeader pageTitle={pageTitle} />
      <AuthLayoutStatus health={health} />
      <AuthLayoutCard
        cardTitle={cardTitle}
        cardDescription={cardDescription}
        footer={footer}
      >
        {children}
      </AuthLayoutCard>
    </div>
  );
}
