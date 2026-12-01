import { createHmac, timingSafeEqual } from "node:crypto";

const SESSION_COOKIE = "document_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be configured in production.");
  }
  return "local-development-secret-change-before-deploy";
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

export function createSessionToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ expiresAt })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;

  try {
    const data: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return (
      typeof data === "object" &&
      data !== null &&
      "expiresAt" in data &&
      typeof data.expiresAt === "number" &&
      data.expiresAt > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUsername =
    process.env.APP_USERNAME ?? (process.env.NODE_ENV === "production" ? "" : "agent@document.com");
  const expectedPassword =
    process.env.APP_PASSWORD ?? (process.env.NODE_ENV === "production" ? "" : "+Mexico1");
  if (!expectedUsername || !expectedPassword) {
    throw new Error("APP_USERNAME and APP_PASSWORD must be configured in production.");
  }

  return safeEqual(username, expectedUsername) && safeEqual(password, expectedPassword);
}

function safeEqual(value: string, expected: string): boolean {
  const actualBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expected);
  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}

export { SESSION_COOKIE, SESSION_TTL_SECONDS };
