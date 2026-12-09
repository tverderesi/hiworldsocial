import { sendEmail } from "../../../lib/email";

function getPasswordResetBaseUrl(): string {
  return (
    process.env.PASSWORD_RESET_URL_BASE ??
    process.env.CLIENT_URL ??
    process.env.APP_URL ??
    "http://hiworld.social"
  );
}

export async function sendPasswordResetEmail(email: string, token: string, language?: string | null) {
  const resetUrl = new URL("/reset-password", getPasswordResetBaseUrl());
  resetUrl.searchParams.set("token", token);

  const message = language === "es"
    ? {
      subject: "Restablece tu contraseña de Hey World",
      html: `
        <p>Solicitaste restablecer la contraseña de tu cuenta de Hey World.</p>
        <p><a href="${resetUrl.toString()}">Restablecer contraseña</a></p>
        <p>Este enlace caduca en 30 minutos. Si no lo solicitaste, puedes ignorar este correo.</p>
      `,
    }
    : {
      subject: "Reset your Hey World password",
      html: `
        <p>You requested a password reset for your Hey World account.</p>
        <p><a href="${resetUrl.toString()}">Reset your password</a></p>
        <p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>
      `,
    };

  await sendEmail({ to: email, ...message });
}
