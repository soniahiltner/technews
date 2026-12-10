import { Button } from "../ui/button";

type AuthFormSubmitProps = {
  isSubmitting: boolean;
  isDisabled: boolean;
  isBackendDown: boolean;
  submitText: string;
  submittingText: string;
};

export function AuthFormSubmit({
  isSubmitting,
  isDisabled,
  isBackendDown,
  submitText,
  submittingText,
}: AuthFormSubmitProps) {
  return (
    <Button type="submit" disabled={isSubmitting || isDisabled || isBackendDown}>
      {isSubmitting ? submittingText : submitText}
    </Button>
  );
}
