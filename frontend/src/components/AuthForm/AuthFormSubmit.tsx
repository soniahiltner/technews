import { Button } from "../ui/button";

type AuthFormSubmitProps = {
  isSubmitting: boolean;
  isBackendDown: boolean;
  submitText: string;
  submittingText: string;
};

export function AuthFormSubmit({
  isSubmitting,
  isBackendDown,
  submitText,
  submittingText,
}: AuthFormSubmitProps) {
  return (
    <Button type="submit" disabled={isSubmitting || isBackendDown}>
      {isSubmitting ? submittingText : submitText}
    </Button>
  );
}
