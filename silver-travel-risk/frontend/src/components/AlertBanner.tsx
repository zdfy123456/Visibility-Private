"use client";

import { AlertTriangle, X, BellRing, MapPin } from "lucide-react";
import { Button } from "./ui/button";

interface Props {
  alertLevel: "warning" | "critical";
  message: string;
  location?: { lat: number; lon: number };
  rules?: Array<{ rule_id: string; reason: string; severity?: string }>;
  onDismiss?: () => void;
  className?: string;
}

export default function AlertBanner({
  alertLevel,
  message,
  location,
  rules,
  onDismiss,
  className = "",
}: Props) {
  const isCritical = alertLevel === "critical";

  return (
    <div
      className={`relative rounded-lg border-2 p-4 ${
        isCritical
          ? "border-red-500 bg-red-50 text-red-900"
          : "border-orange-400 bg-orange-50 text-orange-900"
      } ${className}`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">
          {isCritical ? (
            <AlertTriangle className="h-6 w-6 text-red-600" />
          ) : (
            <BellRing className="h-6 w-6 text-orange-600" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-lg">
            {isCritical ? "🚨 紧急告警" : "⚠️ 风险提醒"}
          </h4>
          <p className="mt-1 text-sm">{message}</p>
          {location && (
            <div className="flex items-center gap-1 mt-2 text-xs opacity-75">
              <MapPin className="h-3 w-3" />
              <span>
                位置: {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
              </span>
            </div>
          )}
          {rules && rules.length > 0 && (
            <div className="mt-3 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider opacity-75">
                触发规则
              </div>
              {rules.map((rule, i) => (
                <div
                  key={i}
                  className={`text-xs rounded px-2 py-1 ${
                    isCritical
                      ? "bg-red-100 text-red-800"
                      : "bg-orange-100 text-orange-800"
                  }`}
                >
                  <span className="font-mono font-bold">{rule.rule_id}</span>
                  <span className="mx-1">·</span>
                  {rule.reason}
                </div>
              ))}
            </div>
          )}
        </div>
        {onDismiss && (
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 h-8 w-8"
            onClick={onDismiss}
            aria-label="关闭告警"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
