import { Resend } from "resend";
import { buildPasswordResetEmailHtml } from "./email/password-reset-email.js";
import { buildVerificationEmailHtml } from "./email/verification-email.js";
export {
  buildDigestEmailHtml,
  buildDigestEmailText,
} from "./email/digest-email.js";
export type {
  DigestTemplateFrequency,
  DigestTemplateItem,
  DigestTemplateLanguage,
  DigestTemplateParams,
} from "./email/digest-email.js";

type VerificationEmailParams = {
  email: string;
  url: string;
};

type PasswordResetEmailParams = {
  email: string;
  url: string;
};

type DigestEmailParams = {
  email: string;
  subject: string;
  html: string;
  text: string;
};

export async function sendDigestEmail({
  email,
  subject,
  html,
  text,
}: DigestEmailParams): Promise<{ id: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is required to send digest emails");
  }

  if (!from) {
    throw new Error("EMAIL_FROM is required to send digest emails");
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: [email],
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`Resend failed to send digest email: ${error.message}`);
  }

  if (!data?.id) {
    throw new Error("Resend did not return a provider message ID.");
  }

  return { id: data.id };
}

export async function sendVerificationEmail({
  email,
  url,
}: VerificationEmailParams): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is required to send verification emails");
  }

  if (!from) {
    throw new Error("EMAIL_FROM is required to send verification emails");
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: "Verifica tu correo en TechNews",
    html: buildVerificationEmailHtml(url),
  });

  if (error) {
    throw new Error(`Resend failed to send verification email: ${error.message}`);
  }
}

export async function sendPasswordResetEmail({
  email,
  url,
}: PasswordResetEmailParams): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is required to send password reset emails");
  }

  if (!from) {
    throw new Error("EMAIL_FROM is required to send password reset emails");
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: "Restablece tu contraseña de TechNews",
    html: buildPasswordResetEmailHtml(url),
  });

  if (error) {
    throw new Error(`Resend failed to send password reset email: ${error.message}`);
  }
}

export async function sendAccountDeletionCompletedEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    throw new Error("RESEND_API_KEY and EMAIL_FROM are required.");
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: "Tus datos de TechNews fueron eliminados",
    html: `
      <p>Hola ${name},</p>
      <p>Los datos asociados a tu cuenta de TechNews fueron eliminados definitivamente.</p>
      <p>Ya no recibirás resúmenes de correo.</p>
    `,
  });

  if (error) {
    throw new Error(`Resend failed to confirm account deletion: ${error.message}`);
  }
}
