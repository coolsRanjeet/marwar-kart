import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "mk_admin";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const DEV_FALLBACK_PASSCODE = "marwar123";

let warned = false;

/** Returns the configured passcode, or null when none is set in production. */
export function getAdminPasscode(): string | null {
  const configured = process.env.ADMIN_PASSCODE?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") {
    if (!warned) {
      warned = true;
      console.warn(
        `[admin] ADMIN_PASSCODE is not set. Using the development passcode "${DEV_FALLBACK_PASSCODE}".`,
      );
    }
    return DEV_FALLBACK_PASSCODE;
  }
  return null;
}

function sign(passcode: string, expires: number): string {
  return createHmac("sha256", passcode).update(`mk-admin:${expires}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  // Hash first so both buffers have equal length.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function passcodeMatches(input: string): boolean {
  const passcode = getAdminPasscode();
  return passcode !== null && safeEqual(input, passcode);
}

export function createSessionToken(): { value: string; maxAgeSeconds: number } | null {
  const passcode = getAdminPasscode();
  if (!passcode) return null;
  const expires = Date.now() + SESSION_MS;
  return { value: `${expires}.${sign(passcode, expires)}`, maxAgeSeconds: SESSION_MS / 1000 };
}

function tokenIsValid(token: string | undefined): boolean {
  const passcode = getAdminPasscode();
  if (!token || !passcode) return false;
  const [expiresRaw, signature] = token.split(".");
  const expires = Number(expiresRaw);
  if (!signature || !Number.isFinite(expires) || expires < Date.now()) return false;
  return safeEqual(signature, sign(passcode, expires));
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return tokenIsValid(store.get(ADMIN_COOKIE)?.value);
}
