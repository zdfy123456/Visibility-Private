"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, FileText, Loader2 } from "lucide-react";
import type { DomesticRouteTestScenario } from "@/data/domestic-route-test-scenarios";
import {
  domesticRouteToItineraryText,
  getDomesticRouteAssessmentDefaults,
} from "@/lib/domestic-route-to-itinerary-text";
import { Button } from "@/components/ui/button";
import { textToFile, uploadService } from "@/services/upload.service";

type GenerationStatus = "idle" | "generating" | "success" | "error";

type DomesticRouteAssessmentButtonProps = {
  route: DomesticRouteTestScenario;
  size?: "sm" | "default";
  variant?: "default" | "outline";
  className?: string;
  idleLabel?: string;
};

const failureMessage =
  "当前无法生成真实评估报告，请确认已登录、后端服务正常运行，并检查网络连接。";

export default function DomesticRouteAssessmentButton({
  route,
  size = "sm",
  variant = "default",
  className,
  idleLabel = "生成真实评估报告",
}: DomesticRouteAssessmentButtonProps) {
  const router = useRouter();
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  const generateReport = async () => {
    setStatus("generating");
    setError(null);
    setReportId(null);

    try {
      const defaults = getDomesticRouteAssessmentDefaults(route);
      const itineraryText = domesticRouteToItineraryText(route);
      const file = textToFile(itineraryText, `${route.id}-${route.name}-演示样本.txt`);
      const result = await uploadService.uploadAndAssess({
        file,
        ageGroup: defaults.ageGroup,
        healthTags: defaults.healthTags,
      });

      if (!result.ok) {
        setStatus("error");
        setError(failureMessage);
        return;
      }

      setStatus("success");
      setReportId(result.data.itinerary_id);
      router.push(`/report/${result.data.itinerary_id}`);
    } catch {
      setStatus("error");
      setError(failureMessage);
    }
  };

  if (reportId && status === "success") {
    return (
      <div className="space-y-2">
        <Button asChild size={size} variant="outline" className={className}>
          <Link href={`/report/${reportId}`}>
            <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
            生成后查看报告
          </Link>
        </Button>
        <p className="text-xs leading-5 text-emerald-700">生成成功，正在打开报告</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        size={size}
        variant={status === "error" ? "outline" : variant}
        className={className}
        disabled={status === "generating"}
        onClick={generateReport}
      >
        {status === "generating" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
        )}
        {status === "generating"
          ? "生成中..."
          : status === "error"
            ? "生成失败，请重试"
            : idleLabel}
      </Button>
      {error ? (
        <p className="flex gap-1 text-xs leading-5 text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
