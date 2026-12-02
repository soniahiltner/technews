import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";

type AuthFormActionsProps = {
  prompt: ReactNode;
  linkLabel: string;
  to: string;
};

export function AuthFormActions({ prompt, linkLabel, to }: AuthFormActionsProps) {
  return (
    <p className="mt-4">
      {prompt}{" "}
      <Button asChild variant="link" className="h-auto p-0">
        <Link to={to}>{linkLabel}</Link>
      </Button>
    </p>
  );
}
