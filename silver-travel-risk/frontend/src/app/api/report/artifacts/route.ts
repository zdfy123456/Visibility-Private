import { NextRequest, NextResponse } from "next/server";
import { listReportArtifacts } from "@/lib/artifact-storage";
import { getReportActor, getReportAuthorizationHeader } from "@/lib/report-auth-context";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const actor = getReportActor(request);
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") || 10);
    const reportId = url.searchParams.get("reportId") || undefined;
    if (!reportId) {
      return NextResponse.json(
        { success: false, error: "reportId is required for artifact list" },
        { status: 400 }
      );
    }
    const artifacts = await listReportArtifacts({
      limit: Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 50) : 10,
      reportId,
      tenantId: actor.tenantId,
      agencyId: actor.agencyId,
      userId: actor.userId,
      includeAnonymous: actor.source !== "jwt",
      authToken: getReportAuthorizationHeader(request),
    });

    return NextResponse.json({
      success: true,
      data: {
        artifacts,
        auth: {
          source: actor.source,
          userId: actor.userId,
          email: actor.email,
          role: actor.role,
        },
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unable to list report artifacts",
      },
      { status: 500 }
    );
  }
}
