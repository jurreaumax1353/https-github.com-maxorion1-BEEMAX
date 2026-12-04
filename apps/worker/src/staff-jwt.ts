import { SignJWT, errors, jwtVerify } from "jose";
import type { Env } from "./types.js";
import type { StaffRole } from "./access.js";

const issuer = "portal-os1";
const audience = "portal-os1-staff";
const roles: StaffRole[] = ["Governor", "Admin", "Operator", "Read Only"];
const encoder = new TextEncoder();
export type StaffJwtClaims = { userId: string; role: StaffRole; sessionId: string; tokenId: string };
export type StaffJwtFailure = "AUTH_002" | "AUTH_003" | "AUTH_004";
export type StaffJwtVerification = { claims: StaffJwtClaims; error?: never } | { claims?: never; error: StaffJwtFailure };
export function jwtKey(env: Env): Uint8Array | null {
  if (!env.STAFF_JWT_SECRET || encoder.encode(env.STAFF_JWT_SECRET).length < 32) return null;
  return encoder.encode(env.STAFF_JWT_SECRET);
}
export async function signStaffJwt(env: Env, claims: StaffJwtClaims, now = Date.now()): Promise<string> {
  const key = jwtKey(env);
  if (!key) throw new Error("Staff session signing is not configured");
  return new SignJWT({ sid: claims.sessionId, role: claims.role }).setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(issuer).setAudience(audience).setSubject(claims.userId).setJti(claims.tokenId)
    .setIssuedAt(Math.floor(now / 1000)).setExpirationTime(Math.floor(now / 1000) + 900).sign(key);
}
export async function verifySignedStaffJwt(token: string, env: Env): Promise<StaffJwtVerification> {
  const key = jwtKey(env);
  if (!key || token.length > 4096) return { error: "AUTH_002" };
  try {
    const { payload, protectedHeader } = await jwtVerify(token, key, { issuer, audience, algorithms: ["HS256"] });
    if (protectedHeader.typ !== "JWT" || typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 120 ||
        typeof payload.sid !== "string" || !/^[a-f0-9-]{36}$/i.test(payload.sid) ||
        typeof payload.jti !== "string" || !/^[a-f0-9-]{36}$/i.test(payload.jti) ||
        typeof payload.exp !== "number" || typeof payload.iat !== "number" || payload.exp <= payload.iat || payload.exp - payload.iat > 900 || payload.iat > Math.floor(Date.now() / 1000) + 60 ||
        typeof payload.role !== "string" || !roles.includes(payload.role as StaffRole)) return { error: "AUTH_002" };
    return { claims: { userId: payload.sub, role: payload.role as StaffRole, sessionId: payload.sid, tokenId: payload.jti } };
  } catch (cause) { return { error: cause instanceof errors.JWTExpired ? "AUTH_003" : "AUTH_002" }; }
}
export async function verifyStaffJwt(token: string, env: Env): Promise<StaffJwtVerification> {
  const signed = await verifySignedStaffJwt(token, env);
  if (signed.error) return signed;
  const session = await env.DB.prepare("SELECT user_id,role,expires_at,revoked_at FROM staff_sessions WHERE id=?")
    .bind(signed.claims.sessionId).first<{ user_id: string; role: string; expires_at: number; revoked_at: number | null }>();
  if (!session || session.user_id !== signed.claims.userId || session.role !== signed.claims.role) return { error: "AUTH_002" };
  if (session.revoked_at !== null) return { error: "AUTH_004" };
  if (session.expires_at <= Date.now()) return { error: "AUTH_003" };
  return signed;
}
