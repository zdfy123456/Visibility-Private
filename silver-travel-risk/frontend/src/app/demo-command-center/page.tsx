import type { Metadata } from "next";
import { DemoCommandCenterShell } from "@/components/demo-command/DemoCommandCenterShell";

export const metadata: Metadata = {
  title: "Demo Command Center | Silver Travel Risk",
  description:
    "Orchestrate product proof, client-facing assets, AI authority content, and export-ready sales materials into one client decision journey.",
};

export default function DemoCommandCenterPage() {
  return <DemoCommandCenterShell />;
}
