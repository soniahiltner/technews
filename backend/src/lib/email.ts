import { Resend } from "resend";

type VerificationEmailParams = {
  email: string;
  url: string;
};

type PasswordResetEmailParams = {
  email: string;
  url: string;
};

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
    html: `
      <p>Verifica tu correo electrónico para activar tu cuenta de TechNews.</p>
      <p><a href="${url}">Verificar correo</a></p>
      <p>Este enlace caduca en 24 horas.</p>
    `,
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
    html: `
      <p>Has solicitado restablecer la contraseña de tu cuenta de TechNews.</p>
      <p><a href="${url}">Restablecer contraseña</a></p>
      <p>Este enlace caduca en una hora.</p>
    `,
  });

  if (error) {
    throw new Error(`Resend failed to send password reset email: ${error.message}`);
  }
}
