import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "higold_admin";
const MAX_AGE = 60 * 60 * 8;

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  };
}

export function signAdminToken(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return jwt.sign(payload, secret, { expiresIn: MAX_AGE });
}

export function verifyAdminToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret || !token) return null;

  try {
    const decoded = jwt.verify(token, secret);
    return decoded?.role === "admin" ? decoded : null;
  } catch {
    return null;
  }
}

export async function getAdminFromCookies() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return verifyAdminToken(token);
}

export { MAX_AGE };
