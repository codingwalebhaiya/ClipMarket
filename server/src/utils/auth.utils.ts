import jwt from "jsonwebtoken";
import type { CookieOptions } from "express";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters");
}

export const AUTH_COOKIE_NAME = "clipmarket_token";

export interface AuthTokenPayload {
  sub: string;
  role: "consumer" | "brand" | "admin";
}

export function generateAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET as string, {
    expiresIn: "7d",
    issuer: "clipmarket-api",
    audience: "clipmarket-client",
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, JWT_SECRET as string, {
    issuer: "clipmarket-api",
    audience: "clipmarket-client",
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.sub !== "string" ||
    !["consumer", "brand", "admin"].includes(decoded.role as string)
  ) {
    throw new Error("Invalid authentication token");
  }

  return {
    sub: decoded.sub,
    role: decoded.role as AuthTokenPayload["role"],
  };
}

export function getAuthCookieOptions(): CookieOptions {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}
