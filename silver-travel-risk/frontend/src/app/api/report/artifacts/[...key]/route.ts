import { NextRequest, NextResponse } from "next/server";
import { getArtifactRecord, readReportArtifact } from "@/lib/artifact-storage";
import { canAccessArtifact, getReportActor } from "@/lib/report-auth-context";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{ key: string[] }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { key } = await params;
    const artifactKey = key.join("/");
    const actor = getReportActor(request);
    const record = await getArtifactRecord(artifactKey);
    if (!record) {
      return NextResponse.json({ error: "Artifact record not found" }, { status: 404 });
    }
    if (!canAccessArtifact(actor, record)) {
      return NextResponse.json({ error: "Forbidden artifact" }, { status: 403 });
    }

    const artifact = await readReportArtifact(artifactKey);
    const body = new ArrayBuffer(artifact.bytes.byteLength);
    new Uint8Array(body).set(artifact.bytes);

    return new NextResponse(body, {
      headers: {
        "Content-Type": artifact.contentType,
        "Content-Disposition": `attachment; filename="${artifact.metadata.filename}"`,
        "X-Artifact-Format": artifact.metadata.artifactFormat,
        "X-Artifact-Checksum": artifact.metadata.checksum,
        "X-Artifact-Record-Id": record?.id || "",
        "X-Artifact-Storage-Strategy": record?.storageProvider || "",
        "X-Template-Id": artifact.metadata.templateId,
        "X-Template-Version": artifact.metadata.templateVersion,
        "X-Page-Count": String(artifact.metadata.pageCount),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Artifact not found" }, { status: 404 });
  }
}
