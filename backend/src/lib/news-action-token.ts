import { createHmac, timingSafeEqual } from "node:crypto";

export type NewsAction =
  | "useful"
  | "notUseful"
  | "remove";

export type NewsActionPayload = {
  userId: string;
  newsItemId: string;
  action: NewsAction;
};

function encode(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createNewsActionToken(
  payload: NewsActionPayload,
  secret: string,
  now = new Date(),
  ttlMs = 7 * 24 * 60 * 60 * 1000,
) {
  const body = encode(JSON.stringify({
    ...payload,
    exp: now.getTime() + ttlMs,
  }));
  return `${body}.${sign(body, secret)}`;
}

export function verifyNewsActionToken(
  token: string,
  secret: string,
  now = new Date(),
): NewsActionPayload | null {
  const [body, signature, ...extra] = token.split(".");
  if (!body || !signature || extra.length > 0) return null;

  const expected = sign(body, secret);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(decode(body)) as
      | (NewsActionPayload & { exp: number })
      | null;
    if (
      !parsed ||
      typeof parsed.userId !== "string" ||
      typeof parsed.newsItemId !== "string" ||
      !["useful", "notUseful", "remove"].includes(parsed.action) ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= now.getTime()
    ) {
      return null;
    }

    return {
      userId: parsed.userId,
      newsItemId: parsed.newsItemId,
      action: parsed.action,
    };
  } catch {
    return null;
  }
}
