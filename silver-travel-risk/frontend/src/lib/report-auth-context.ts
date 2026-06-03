import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import type { ArtifactActor } from "@/lib/artifact-storage";

interface JwtPayload {
  sub?: string;
  email?: string;
  name?: string;
  role?: string;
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
        agencyId: payload.agency_id ?? null,
        source: "jwt",
      };
    }
  }

  const fallbackUserId = request.headers.get("x-user-id") || request.headers.get("x-agency-id");
  if (fallbackUserId) {
    return {
      userId: fallbackUserId,
      email: request.headers.get("x-user-email") || undefined,
      name: request.headers.get("x-user-name") || undefined,
      role: request.headers.get("x-user-role") || "user",
      agencyId: request.headers.get("x-agency-id"),
      source: "header-fallback",
    };
  }

  return {
    userId: process.env.NODE_ENV === "production" ? undefined : "development-user",
    email: process.env.NODE_ENV === "production" ? undefined : "development@local",
    role: "anonymous",
    agencyId: null,
    source: process.env.NODE_ENV === "production" ? "anonymous" : "development",
  };
}

export function actorLabel(actor: ArtifactActor) {
  return actor.email || actor.name || actor.userId || actor.source;
}

export function canAccessArtifact(actor: ArtifactActor, recordUserId?: string) {
  if (!recordUserId) return true;
  if (actor.role === "admin") return true;
  return actor.userId === recordUserId;
}

function readBearerToken(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) return null;
  return authorization.slice("bearer ".length).trim();
}

function verifyJwtPayload(token: string): JwtPayload | null {
  const secret = process.env.JWT_SECRET || process.env.NEXT_JWT_SECRET;
  if (!secret) return null;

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
