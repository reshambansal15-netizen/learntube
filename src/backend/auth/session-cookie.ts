import crypto from "node:crypto";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";

// In production use the __Host- prefix (requires Secure + Path=/). In local
// development we can't reliably set Secure cookies over http://localhost, so
// fall back to a plain name to ensure the browser stores the cookie during dev.
const isProd = process.env.NODE_ENV === "production";
const SESSION_COOKIE = isProd ? "__Host-session" : "session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function sessionExpiry(): Date {
  return new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
}

export function setSessionCookie(token: string) {
  const attrs = [
    `${SESSION_COOKIE}=${token}`,
    "HttpOnly",
    // __Host- requires Secure; in local (non-https) dev this is relaxed so
    // the cookie still works over http://localhost.
    ...(isProd ? ["Secure"] : []),
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  setResponseHeader("Set-Cookie", attrs.join("; "));
}

export function clearSessionCookie() {
  setResponseHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; ${isProd ? "Secure; " : ""}SameSite=Lax; Path=/; Max-Age=0`,
  );
}

export function readSessionToken(): string | null {
  const header = getRequestHeader("cookie");
  if (!header) return null;
  for (const part of header.split(/;\s*/)) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq) === SESSION_COOKIE) return part.slice(eq + 1);
  }
  return null;
}
