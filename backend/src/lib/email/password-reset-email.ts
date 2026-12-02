function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function buildPasswordResetEmailHtml(url: string): string {
  const safeUrl = escapeHtml(url);

  return `
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Restablece tu contraseña — TechNews</title>
  </head>
  <body style="margin:0; padding:32px 16px; background-color:#f8fafc; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:600px; border-collapse:collapse; background-color:#ffffff; border:1px solid #dfe7ef; border-radius:12px; overflow:hidden;">
            <tr>
              <td style="padding:24px 32px; background-color:#6496ba;">
                <p style="margin:0; font-size:22px; line-height:28px; font-weight:700; color:#ffffff;">TechNews</p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 12px; font-size:24px; line-height:32px; font-weight:700; color:#1f2937;">Restablece tu contraseña</p>
                <p style="margin:0 0 24px; font-size:16px; line-height:24px; color:#475569;">
                  Hemos recibido una solicitud para cambiar la contraseña de tu cuenta de TechNews.
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="border-radius:8px; background-color:#6496ba;">
                      <a href="${safeUrl}" style="display:inline-block; padding:12px 20px; font-size:16px; line-height:20px; font-weight:700; text-decoration:none; color:#ffffff;">Restablecer contraseña</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 8px; font-size:14px; line-height:20px; color:#64748b;">
                  Este enlace caduca en una hora.
                </p>
                <p style="margin:0; font-size:13px; line-height:20px; color:#64748b;">
                  Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
                  <a href="${safeUrl}" style="color:#6496ba; word-break:break-all;">${safeUrl}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px; border-top:1px solid #e2e8f0; background-color:#f8fafc;">
                <p style="margin:0; font-size:12px; line-height:18px; color:#64748b;">
                  Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña actual no cambiará.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`.trim();
}
