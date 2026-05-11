"use client";

interface Props {
  status: "uploading" | "assessing" | "done" | "error";
  error: string;
  itineraryId: string;
}

const STEPS = [
  { key: "uploading", label: "上传文件" },
  { key: "assessing", label: "AI 解析与风险评估" },
  { key: "done", label: "完成" },
];

export default function ProcessingStatus({ status, error, itineraryId }: Props) {
  const currentStep = STEPS.findIndex((s) => s.key === status);
  const isError = status === "error";

  return (
    <div className="mx-auto max-w-lg space-y-6 text-center">
      <h2 className="text-xl font-semibold">
        {isError ? "处理出错" : status === "done" ? "评估完成" : "正在处理..."}
      </h2>

      {isError ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div className="space-y-2">
          {STEPS.map((step, i) => (
            <div key={step.key} className="flex items-center gap-3">
              <div
                className={"flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium " +
                  (i < currentStep
                    ? "bg-green-500 text-white"
                    : i === currentStep
                      ? "bg-blue-600 text-white animate-pulse"
                      : "bg-gray-200 text-gray-500")}
              >
                {i < currentStep ? "OK" : i + 1}
              </div>
              <span className={i <= currentStep ? "text-gray-900" : "text-gray-400"}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {itineraryId && (
        <p className="text-sm text-gray-500">行程 ID: {itineraryId}</p>
      )}
    </div>
  );
}
