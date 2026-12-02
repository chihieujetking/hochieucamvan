import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const sessionCookie = "camvan-admin";
export const sessionLength = 60 * 60 * 8;

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

export function adminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= 12 ? password : undefined;
}

export function passwordMatches(input: string, password: string) {
  return timingSafeEqual(hash(input), hash(password));
}

export function createSession(password: string, expiry: number) {
  return expiry + "." + createHmac("sha256", password).update(String(expiry)).digest("hex");
}

export async function isAdmin() {
  const password = adminPassword();
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!password || !token) return false;
  const expiry = Number(token.split(".", 1)[0]);
  return Number.isSafeInteger(expiry) && expiry > Date.now() && passwordMatches(token, createSession(password, expiry));
}
