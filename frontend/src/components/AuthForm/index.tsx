import type { ReactNode, SubmitEventHandler } from "react";
import { AuthFormSubmit } from "./AuthFormSubmit";

type AuthFormProps = {
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  isSubmitting: boolean;
  isDisabled?: boolean;
  isBackendDown: boolean;
  submitText: string;
  submittingText: string;
  children: ReactNode;
};

export function AuthForm({
  onSubmit,
  isSubmitting,
  isDisabled = false,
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
        isDisabled={isDisabled}
        isBackendDown={isBackendDown}
        submitText={submitText}
        submittingText={submittingText}
      />
    </form>
  );
}
