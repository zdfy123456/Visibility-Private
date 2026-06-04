import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getReportActor } from "../report-auth-context";

const previousEnv = { ...process.env };

afterEach(() => {
  vi.unstubAllEnvs();
  process.env = { ...previousEnv };
});

describe("report artifact auth context", () => {
  it("fails fast in production when a bearer token is present but JWT secret is missing", () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.JWT_SECRET;
    delete process.env.NEXT_JWT_SECRET;

    const request = new NextRequest("http://localhost/api/report/artifacts?reportId=report-1", {
      headers: { Authorization: `Bearer ${signTestJwt("secret-that-is-not-configured")}` },
    });

    expect(() => getReportActor(request)).toThrow(/JWT_SECRET/);
  });

  it("keeps header fallback marked as header-fallback when auth is not fully connected", () => {
    const request = new NextRequest("http://localhost/api/report/artifacts?reportId=report-1", {
      headers: {
        "x-user-id": "user-1",
        "x-user-email": "advisor@example.com",
        "x-agency-id": "agency-1",
      },
    });

    expect(getReportActor(request)).toMatchObject({
      userId: "user-1",
      email: "advisor@example.com",
      agencyId: "agency-1",
      source: "header-fallback",
    });
  });
});

function signTestJwt(secret: string) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ sub: "user-1", email: "advisor@example.com", exp: 4102444800 })
  ).toString("base64url");
  const signature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}
