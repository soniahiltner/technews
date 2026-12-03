import { z } from "zod";

type AuthMessages = {
  emailInvalid: string;
  passwordRequired: string;
  passwordMin: string;
  nameRequired: string;
  nameMin: string;
  confirmPasswordRequired: string;
  passwordsMismatch: string;
};

export function createEmailSchema(message: string) {
  return z.email(message);
}

export function createPasswordSchema(messages: AuthMessages) {
  return z
    .string()
    .min(1, messages.passwordRequired)
    .min(8, messages.passwordMin);
}

export function createLoginSchema(messages: AuthMessages) {
  return z.object({
    email: createEmailSchema(messages.emailInvalid),
    password: createPasswordSchema(messages),
  });
}

export function createRegisterSchema(messages: AuthMessages) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, messages.nameRequired)
      .min(2, messages.nameMin),
    email: createEmailSchema(messages.emailInvalid),
    password: createPasswordSchema(messages),
  });
}

export function createResetPasswordSchema(messages: AuthMessages) {
  return z
    .object({
      password: createPasswordSchema(messages),
      confirmPassword: z
        .string()
        .min(1, messages.confirmPasswordRequired),
    })
    .refine(
      (values) => values.password === values.confirmPassword,
      {
        message: messages.passwordsMismatch,
        path: ["confirmPassword"],
      },
    );
}

export type LoginFormValues = z.infer<
  ReturnType<typeof createLoginSchema>
>;
export type RegisterFormValues = z.infer<
  ReturnType<typeof createRegisterSchema>
>;
export type ResetPasswordFormValues = z.infer<
  ReturnType<typeof createResetPasswordSchema>
>;
