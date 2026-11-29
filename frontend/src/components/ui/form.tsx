import * as React from "react";
import { cn } from "@/lib/utils";

function FormField({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-2", className)} {...props} />;
}

type FormMessageProps = React.ComponentProps<"p"> & {
  message?: string;
};

function FormMessage({ className, message, ...props }: FormMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <p className={cn("text-sm text-destructive", className)} {...props}>
      {message}
    </p>
  );
}

export { FormField, FormMessage };
