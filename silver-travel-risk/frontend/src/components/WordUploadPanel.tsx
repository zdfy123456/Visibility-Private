"use client";

import { useState, useCallback, useRef } from "react";
import { Upload, FileText, X, AlertTriangle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import {
  ALLOWED_WORD_EXTENSIONS,
  ALLOWED_WORD_MIME_TYPES,
  MAX_WORD_FILE_SIZE_MB,
  MAX_WORD_FILE_SIZE_BYTES,
} from "@/lib/types";
import type { UploadInputResult } from "@/lib/types";

interface WordUploadPanelProps {
  onParsed: (result: UploadInputResult) => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateWordFile(file: File): string | null {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  if (!ALLOWED_WORD_EXTENSIONS.includes(ext)) {
    return `不支持的文件类型: ${ext || "无后缀"}。仅支持 ${ALLOWED_WORD_EXTENSIONS.join(" / ")} 格式`;
  }
  if (file.size > MAX_WORD_FILE_SIZE_BYTES) {
    return `文件过大 (${formatSize(file.size)})，上限 ${MAX_WORD_FILE_SIZE_MB}MB`;
  }
  if (file.size === 0) {
    return "文件为空";
  }
  return null;
}

export default function WordUploadPanel({
  onParsed,
  onError,
  disabled = false,
}: WordUploadPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptFile = useCallback(
    (f: File) => {
      const err = validateWordFile(f);
      if (err) {
        setValidationError(err);
        setFile(null);
        return;
      }
      setFile(f);
      setValidationError("");
      onError("");
    },
    [onError]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) acceptFile(f);
    },
    [acceptFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) acceptFile(f);
      // reset so same file can be re-selected
      e.target.value = "";
    },
    [acceptFile]
  );

  const handleUpload = useCallback(async () => {
    if (!file) return;
    setIsUploading(true);
    setValidationError("");
    try {
      const resp = await apiClient.uploadInputFile(file);
      if (resp.success && resp.data) {
        onParsed(resp.data);
      } else {
        const msg = resp.error ?? "文件解析失败";
        onError(msg);
      }
    } catch {
      onError("网络连接失败");
    } finally {
      setIsUploading(false);
    }
  }, [file, onParsed, onError]);

  const handleClear = useCallback(() => {
    setFile(null);
    setValidationError("");
  }, []);

  const canUpload = file !== null && !isUploading && !disabled;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-muted-foreground" />
          Word 文件上传
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* --- 拖拽区域 --- */}
        <div
          className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : file
                ? "border-green-400 bg-green-50 dark:bg-green-950/20"
                : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          data-testid="word-drop-zone"
        >
          {file ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <p className="font-medium text-sm">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={isUploading || disabled}
                data-testid="word-clear-btn"
              >
                <X className="mr-1 h-4 w-4" />
                移除
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-center">
              <Upload className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">拖拽 Word 文件到此处，或点击选择</p>
              <p className="text-xs text-muted-foreground">
                支持 .docx / .doc 格式，最大 {MAX_WORD_FILE_SIZE_MB}MB
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled}
                data-testid="word-select-btn"
              >
                选择文件
              </Button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={ALLOWED_WORD_MIME_TYPES.join(",")}
            onChange={handleFileChange}
            data-testid="word-file-input"
          />
        </div>

        {/* --- 校验错误 --- */}
        {validationError && (
          <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* --- 上传按钮 --- */}
        {file && (
          <Button
            className="w-full"
            onClick={handleUpload}
            disabled={!canUpload}
            data-testid="word-upload-btn"
          >
            <Upload className="mr-2 h-4 w-4" />
            {isUploading ? "解析中..." : "上传并解析"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
