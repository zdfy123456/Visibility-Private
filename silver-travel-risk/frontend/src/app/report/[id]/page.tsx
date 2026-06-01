"use client";

import { useParams } from "next/navigation";
import ReportView from "@/features/report/ReportView";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  return <ReportView itineraryId={id} />;
}
