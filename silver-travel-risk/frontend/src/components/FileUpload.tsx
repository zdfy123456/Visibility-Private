"use client";

import { useCallback, useState } from "react";
import {
  AGE_GROUP_OPTIONS,
  HEALTH_TAG_OPTIONS,
} from "@/lib/types";
import { uploadFile, assessItinerary } from "@/lib/api";
import ProcessingStatus from "./ProcessingStatus";
import { useRouter } from "next/navigation";

export default function FileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [ageGroup, setAgeGroup] = useState("");
  const [healthTags, setHealthTags] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "uploading" | "assessing" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [itineraryId, setItineraryId] = useState("");
  const router = useRouter();

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && (f.name.endsWith(".docx") || f.name.endsWith(".pdf"))) {
      setFile(f);
      setError("");
    } else {
      setError("请上传 .docx 或 .pdf 格式的行程文件");
    }
  }, []);

  const handleSubmit = async () => {
    if (!file) return;
    setStatus("uploading");
    try {
      const res = await uploadFile(file, ageGroup, healthTags);
      if (!res.success || !res.data) {
        setError(res.error || "上传失败");
        setStatus("error");
        return;
      }
      const id = res.data.itinerary_id;
      setItineraryId(id);
      setStatus("assessing");

      const assessRes = await assessItinerary(id);
      if (!assessRes.success) {
        setError(assessRes.error || "评估失败");
        setStatus("error");
        return;
      }
      setStatus("done");
      router.push("/report/" + id);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "网络错误，请重试";
      console.error("文件上传/评估失败:", err);
      setError(message);
      setStatus("error");
    }
  };

  const toggleTag = (tag: string) => {
    setHealthTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  if (status !== "idle" && status !== "error") {
    return <ProcessingStatus status={status} error={error} itineraryId={itineraryId} />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">上传行程文件</h2>
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="flex h-48 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-white transition hover:border-blue-400 hover:bg-blue-50"
        >
          <div className="text-center text-gray-500">
            {file ? (
              <p className="text-blue-600">{file.name}</p>
            ) : (
              <>
                <p className="text-lg">拖拽行程文件到此处</p>
                <p className="text-sm">支持 .docx / .pdf 格式，最大 10MB</p>
              </>
            )}
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
      <div className="space-y-3">
        <h3 className="font-medium">客群信息</h3>
        <div>
          <label className="mb-1 block text-sm text-gray-600">年龄段</label>
          <select
            className="w-full rounded-lg border px-3 py-2"
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value)}
          >
            <option value="">请选择</option>
            {AGE_GROUP_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-600">慢病标签（可多选）</label>
          <div className="flex flex-wrap gap-2">
            {HEALTH_TAG_OPTIONS.map((tag) => (
              <button
                key={tag.value}
                type="button"
                onClick={() => toggleTag(tag.value)}
                className={"rounded-full px-3 py-1 text-sm border transition " +
                  (healthTags.includes(tag.value)
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-300 hover:border-blue-400")}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <button
        onClick={handleSubmit}
        disabled={!file}
        className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        开始分析
      </button>
    </div>
  );
}
