import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import type { ArtifactActor } from "@/lib/artifact-storage";

interface JwtPayload {
  sub?: string;
  email?: string;
  name?: string;
  role?: string;
  tenant_id?: string | null;
  agency_id?: string | null;
  exp?: number;
}

export function getReportActor(request: NextRequest): ArtifactActor {
  const bearer = readBearerToken(request);
  if (bearer) {
    const payload = verifyJwtPayload(bearer);
    if (payload?.sub) {
      return {
        userId: payload.sub,
        email: payload.email,
        name: payload.name,
        role: payload.role || "user",
        tenantId: payload.tenant_id ?? null,
        agencyId: payload.agency_id ?? null,
        source: "jwt",
      };
    }
    throw new Error("Invalid Bearer JWT for report artifact request.");
  }

  const fallbackUserId = request.headers.get("x-user-id") || request.headers.get("x-agency-id");
  if (fallbackUserId) {
    // 生产限制：当前 Next artifact route 在认证系统未完全接通时保留 header fallback，
    // 仅用于写入 metadata source，不应替代后端 JWT 权限校验。
    return {
      userId: fallbackUserId,
      email: request.headers.get("x-user-email") || undefined,
      name: request.headers.get("x-user-name") || undefined,
      role: request.headers.get("x-user-role") || "user",
      tenantId: request.headers.get("x-tenant-id"),
      agencyId: request.headers.get("x-agency-id"),
      source: "header-fallback",
    };
  }

  return {
    userId: process.env.NODE_ENV === "production" ? undefined : "development-user",
    email: process.env.NODE_ENV === "production" ? undefined : "development@local",
    role: "anonymous",
    tenantId: null,
    agencyId: null,
    source: process.env.NODE_ENV === "production" ? "anonymous" : "development",
  };
}

export function actorLabel(actor: ArtifactActor) {
  return actor.email || actor.name || actor.userId || actor.source;
}

export function canAccessArtifact(
  actor: ArtifactActor,
  record: { userId?: string; agencyId?: string | null }
) {
  if (actor.role === "admin") return true;
  if (record.userId && actor.userId === record.userId) return true;
  if (record.agencyId && actor.agencyId === record.agencyId) return true;
  return !record.userId && actor.source !== "jwt";
}

export function getReportAuthorizationHeader(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  return authorization?.toLowerCase().startsWith("bearer ") ? authorization : null;
}

function readBearerToken(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) return null;
  return authorization.slice("bearer ".length).trim();
}

function verifyJwtPayload(token: string): JwtPayload | null {
  const secret = process.env.JWT_SECRET || process.env.NEXT_JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "JWT_SECRET or NEXT_JWT_SECRET is required for production report artifact JWT verification."
      );
    }
    return null;
  }

  const [headerEncoded, payloadEncoded, signatureEncoded] = token.split(".");
  if (!headerEncoded || !payloadEncoded || !signatureEncoded) return null;

  try {
    const header = JSON.parse(base64UrlDecode(headerEncoded).toString("utf8")) as {
      alg?: string;
    };
    if (header.alg !== "HS256") return null;

    const expected = createHmac("sha256", secret)
      .update(`${headerEncoded}.${payloadEncoded}`)
      .digest("base64url");
    if (!safeEqual(expected, signatureEncoded)) return null;

    const payload = JSON.parse(base64UrlDecode(payloadEncoded).toString("utf8")) as JwtPayload;
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, "base64url");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.byteLength !== rightBuffer.byteLength) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}
