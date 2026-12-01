import type { SubmitEventHandler, ReactNode } from "react";
import { Button } from "./ui/button";

type AuthFormProps = {
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  isSubmitting: boolean;
  isBackendDown: boolean;
  submitText: string;
  submittingText: string;
  children: ReactNode;
};

export function AuthForm({
  onSubmit,
  isSubmitting,
  isBackendDown,
  submitText,
  submittingText,
  children,
}: AuthFormProps) {
  return (
    <form className="login-form" onSubmit={onSubmit} noValidate>
      {children}
      <Button type="submit" disabled={isSubmitting || isBackendDown}>
        {isSubmitting ? submittingText : submitText}
      </Button>
    </form>
  );
}
