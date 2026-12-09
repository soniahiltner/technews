export type DigestTemplateLanguage = "es" | "en";
export type DigestTemplateFrequency =
  | "daily"
  | "weekly"
  | "monthly";

export type DigestTemplateItem = {
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string | null;
  publishedAt: Date;
  originalUrl: string;
  relation: "direct" | "related";
  usefulActionUrl?: string;
  notUsefulActionUrl?: string;
};

export type DigestTemplateParams = {
  language: DigestTemplateLanguage;
  userName?: string;
  frequency: DigestTemplateFrequency;
  items: DigestTemplateItem[];
  unsubscribeActionUrl?: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function safeWebUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function getCopy(language: DigestTemplateLanguage) {
  if (language === "en") {
    return {
      title: "Your TechNews digest",
      greeting: "Hello",
      direct: "Direct",
      related: "Related",
      read: "Read article",
      source: "Source",
      date: "Date",
      daily: "Daily",
      weekly: "Weekly",
      monthly: "Monthly",
      empty: "There are no new stories for this digest.",
      footer: "You receive this email because you enabled TechNews digests.",
      unsubscribe: "Unsubscribe from digest",
      useful: "Useful",
      notUseful: "Not useful",
    };
  }

  return {
    title: "Tu resumen de TechNews",
    greeting: "Hola",
    direct: "Directa",
    related: "Relacionada",
    read: "Leer noticia",
    source: "Fuente",
    date: "Fecha",
    daily: "Diario",
    weekly: "Semanal",
    monthly: "Mensual",
    empty: "No hay noticias nuevas para este resumen.",
    footer: "Recibes este correo porque tienes activados los resúmenes de TechNews.",
    unsubscribe: "Darme de baja del resumen",
    useful: "Útil",
    notUseful: "No útil",
  };
}

function formatDate(date: Date, language: DigestTemplateLanguage) {
  return new Intl.DateTimeFormat(
    language === "es" ? "es-ES" : "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    },
  ).format(date);
}

export function buildDigestEmailHtml(
  params: DigestTemplateParams,
): string {
  const copy = getCopy(params.language);
  const frequency =
    params.frequency === "daily"
      ? copy.daily
      : params.frequency === "weekly"
        ? copy.weekly
        : copy.monthly;
  const greeting = params.userName?.trim()
    ? `${copy.greeting}, ${escapeHtml(params.userName.trim())}:`
    : `${copy.title}:`;

  const cards = params.items.length === 0
    ? `
      <tr>
        <td style="padding:24px; border:1px solid #e2e8f0; border-radius:10px;">
          <p style="margin:0; color:#475569; font-size:15px;">${copy.empty}</p>
        </td>
      </tr>
    `
    : params.items.map((item) => {
        const safeOriginalUrl = safeWebUrl(item.originalUrl);
        const safeSourceUrl = safeWebUrl(item.sourceUrl);
        const sourceLink = safeSourceUrl
          ? `<a href="${escapeHtml(safeSourceUrl)}" style="color:#6496ba; text-decoration:none;">${escapeHtml(item.sourceName)}</a>`
          : escapeHtml(item.sourceName);
        const readLink = safeOriginalUrl
          ? `<a href="${escapeHtml(safeOriginalUrl)}" style="display:inline-block; margin-top:14px; color:#6496ba; font-weight:700; text-decoration:none;">${copy.read} &rarr;</a>`
          : "";
        const usefulLink = safeWebUrl(item.usefulActionUrl ?? null)
          ? `<a href="${escapeHtml(safeWebUrl(item.usefulActionUrl ?? null)!)}" style="display:inline-block; margin:14px 8px 0 0; color:#2563eb; font-weight:700; text-decoration:none;">${copy.useful}</a>`
          : "";
        const notUsefulLink = safeWebUrl(item.notUsefulActionUrl ?? null)
          ? `<a href="${escapeHtml(safeWebUrl(item.notUsefulActionUrl ?? null)!)}" style="display:inline-block; margin:14px 0 0; color:#64748b; font-weight:700; text-decoration:none;">${copy.notUseful}</a>`
          : "";

        return `
          <tr>
            <td style="padding:20px 24px; border:1px solid #e2e8f0; border-radius:10px;">
              <p style="margin:0 0 8px; color:#6496ba; font-size:12px; font-weight:700; text-transform:uppercase;">
                ${item.relation === "direct" ? copy.direct : copy.related}
              </p>
              <p style="margin:0 0 8px; color:#1f2937; font-size:20px; line-height:26px; font-weight:700;">
                ${escapeHtml(item.title)}
              </p>
              <p style="margin:0 0 12px; color:#475569; font-size:15px; line-height:22px;">
                ${escapeHtml(item.summary)}
              </p>
              <p style="margin:0; color:#64748b; font-size:12px; line-height:18px;">
                ${copy.source}: ${sourceLink}<br>
                ${copy.date}: ${escapeHtml(formatDate(item.publishedAt, params.language))}
              </p>
              ${readLink}
              ${usefulLink}
              ${notUsefulLink}
            </td>
          </tr>
          <tr><td style="height:12px;"></td></tr>
        `;
      }).join("");

  return `
<!doctype html>
<html lang="${params.language}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${copy.title} — TechNews</title>
  </head>
  <body style="margin:0; padding:32px 16px; background:#f8fafc; color:#1f2937; font-family:Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:600px; border-collapse:separate;">
            <tr>
              <td style="padding:20px 24px; border-radius:10px 10px 0 0; background:#6496ba;">
                <p style="margin:0; color:#fff; font-size:22px; font-weight:700;">TechNews</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 24px; background:#fff; border:1px solid #dfe7ef; border-top:0;">
                <p style="margin:0 0 8px; color:#1f2937; font-size:24px; line-height:32px; font-weight:700;">
                  ${copy.title}
                </p>
                <p style="margin:0 0 20px; color:#64748b; font-size:14px;">
                  ${greeting} ${frequency}
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  ${cards}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px; color:#64748b; font-size:12px; line-height:18px;">
                ${copy.footer}
                ${
                  safeWebUrl(params.unsubscribeActionUrl ?? null)
                    ? `<br><a href="${escapeHtml(safeWebUrl(params.unsubscribeActionUrl ?? null)!)}" style="color:#64748b; text-decoration:underline;">${copy.unsubscribe}</a>`
                    : ""
                }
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

export function buildDigestEmailText(
  params: DigestTemplateParams,
): string {
  const copy = getCopy(params.language);
  const frequency =
    params.frequency === "daily"
      ? copy.daily
      : params.frequency === "weekly"
        ? copy.weekly
        : copy.monthly;
  const greeting = params.userName?.trim()
    ? `${copy.greeting}, ${params.userName.trim()}`
    : copy.title;

  const itemText = params.items.length === 0
    ? copy.empty
    : params.items.map((item, index) => {
        const originalUrl = safeWebUrl(item.originalUrl);
        return [
          `${index + 1}. ${item.relation === "direct" ? copy.direct : copy.related}`,
          item.title,
          item.summary,
          `${copy.source}: ${item.sourceName}`,
          `${copy.date}: ${formatDate(item.publishedAt, params.language)}`,
          originalUrl ? `${copy.read}: ${originalUrl}` : "",
          item.usefulActionUrl ? `${copy.useful}: ${item.usefulActionUrl}` : "",
          item.notUsefulActionUrl
            ? `${copy.notUseful}: ${item.notUsefulActionUrl}`
            : "",
        ].filter(Boolean).join("\n");
      }).join("\n\n");

  return [
    copy.title,
    `${greeting} - ${frequency}`,
    "",
    itemText,
    "",
    copy.footer,
    params.unsubscribeActionUrl
      ? `${copy.unsubscribe}: ${params.unsubscribeActionUrl}`
      : "",
  ].join("\n");
}
