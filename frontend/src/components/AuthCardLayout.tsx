import type { ReactNode } from "react";
import type { BackendHealth } from "../hooks/useBackendHealth";
import { BackendStatus } from "./BackendStatus";
import { ThemeToggle } from "./theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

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
      <div className="top-nav">
        <h1>{pageTitle}</h1>
        <ThemeToggle />
      </div>
      <BackendStatus health={health} />
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>{cardTitle}</CardTitle>
          <CardDescription>{cardDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          {children}
          {footer}
        </CardContent>
      </Card>
    </div>
  );
}
