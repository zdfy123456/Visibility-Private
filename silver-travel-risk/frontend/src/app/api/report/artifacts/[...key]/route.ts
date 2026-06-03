import { NextRequest, NextResponse } from "next/server";
import { readReportArtifact } from "@/lib/artifact-storage";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{ key: string[] }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { key } = await params;
    const artifactKey = key.join("/");
    const artifact = await readReportArtifact(artifactKey);
    const body = new ArrayBuffer(artifact.bytes.byteLength);
    new Uint8Array(body).set(artifact.bytes);

    return new NextResponse(body, {
      headers: {
        "Content-Type": artifact.contentType,
        "Content-Disposition": `attachment; filename="${artifact.metadata.filename}"`,
        "X-Artifact-Format": artifact.metadata.artifactFormat,
        "X-Artifact-Checksum": artifact.metadata.checksum,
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
