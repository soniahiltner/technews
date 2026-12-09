import { createHmac, timingSafeEqual } from "node:crypto";

type DeliveryAction = "unsubscribe";

export type DeliveryActionPayload = {
  userId: string;
  action: DeliveryAction;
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

export function createDeliveryActionToken(
  payload: DeliveryActionPayload,
  secret: string,
  now = new Date(),
  ttlMs = 30 * 24 * 60 * 60 * 1000,
) {
  const body = encode(
    JSON.stringify({
      ...payload,
      exp: now.getTime() + ttlMs,
    }),
  );
  return `${body}.${sign(body, secret)}`;
}

export function verifyDeliveryActionToken(
  token: string,
  secret: string,
  now = new Date(),
): DeliveryActionPayload | null {
  const [body, signature, ...rest] = token.split(".");
  if (!body || !signature || rest.length > 0) return null;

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
      | (DeliveryActionPayload & { exp: number })
      | null;
    if (
      !parsed ||
      typeof parsed.userId !== "string" ||
      parsed.action !== "unsubscribe" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= now.getTime()
    ) {
      return null;
    }

    return {
      userId: parsed.userId,
      action: parsed.action,
    };
  } catch {
    return null;
  }
}
