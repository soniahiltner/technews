import type { ReactNode, SubmitEventHandler } from "react";
import { AuthFormSubmit } from "./AuthFormSubmit";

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
      <AuthFormSubmit
        isSubmitting={isSubmitting}
        isBackendDown={isBackendDown}
        submitText={submitText}
        submittingText={submittingText}
      />
    </form>
  );
}
