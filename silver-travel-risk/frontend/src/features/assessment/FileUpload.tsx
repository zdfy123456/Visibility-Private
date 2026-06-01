"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, Upload, ClipboardPaste, FileUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpload } from "@/hooks/useUpload";
import ProcessingStatus from "@/components/ProcessingStatus";
import { textToFile } from "@/services/upload.service";
import { AGE_GROUP_OPTIONS, HEALTH_TAG_OPTIONS } from "@/lib/types";

const ALLOWED_EXTS = [".pdf", ".docx", ".wps", ".txt"];

function validateFilePick(f: File): string | null {
  const ext = "." + f.name.split(".").pop()?.toLowerCase();
  if (!ALLOWED_EXTS.includes(ext)) {
    return `不支持的文件类型: ${ext || "无后缀"}。仅支持 ${ALLOWED_EXTS.join(" / ")} 格式`;
  }
  return null;
}

export default function FileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [healthTags, setHealthTags] = useState<string[]>([]);
  const [validationError, setValidationError] = useState("");
  const [tab, setTab] = useState<"file" | "text">("file");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { status, error, itineraryId, isProcessing, upload } = useUpload();

  /* ---- file drop / select ---- */
  const acceptFile = useCallback((f: File) => {
    const err = validateFilePick(f);
    if (err) {
      setValidationError(err);
      return;
    }
    setFile(f);
    setValidationError("");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) acceptFile(f);
    },
    [acceptFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) acceptFile(f);
    },
    [acceptFile]
  );

  const handleDropZoneKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  }, []);

  /* ---- paste handler for the whole container ---- */
  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const target = e.target as HTMLElement;
      // let natural paste work inside the textarea
      if (target.tagName === "TEXTAREA" || target.closest('[contenteditable="true"]')) return;

      const items = e.clipboardData.items;
      if (items.length === 1 && items[0].kind === "file") {
        e.preventDefault();
        const f = items[0].getAsFile();
        if (f) acceptFile(f);
        return;
      }

      const pastedText = e.clipboardData.getData("text/plain");
      if (pastedText && pastedText.length > 20) {
        e.preventDefault();
        setTextInput(pastedText);
        setTab("text");
        setValidationError("");
      }
    },
    [acceptFile]
  );

  /* ---- submit ---- */
  const handleSubmit = async () => {
    setValidationError("");

    if (tab === "file") {
      if (!file) return;
      await upload({ file, ageGroup, healthTags });
    } else {
      const trimmed = textInput.trim();
      if (!trimmed) {
        setValidationError("请输入行程文本内容");
        return;
      }
      const f = textToFile(trimmed);
      await upload({ file: f, ageGroup, healthTags });
    }
  };

  const toggleTag = (tag: string) => {
    setHealthTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, tag: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleTag(tag);
    }
  };

  const hasContent = tab === "file" ? !!file : textInput.trim().length > 0;

  if (isProcessing || status === "done") {
    return <ProcessingStatus status={status} error={error} itineraryId={itineraryId} />;
  }

  return (
    <div className="w-full space-y-4" onPaste={handlePaste}>
      {/* Upload Zone */}
      <Card className="rounded-lg border-slate-200 shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-slate-50/80 px-4 py-3">
          <CardTitle className="text-base">上传行程文件</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "file" | "text")}>
            <TabsList className="h-12 w-full p-0.5">
              <TabsTrigger value="file" className="h-11 flex-1 gap-2">
                <FileUp className="h-4 w-4" />
                文件上传
              </TabsTrigger>
              <TabsTrigger value="text" className="h-11 flex-1 gap-2">
                <ClipboardPaste className="h-4 w-4" />
                文字输入
              </TabsTrigger>
            </TabsList>

            {/* --- FILE TAB --- */}
            <TabsContent value="file" className="mt-4 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_EXTS.join(",")}
                onChange={handleFileChange}
                className="hidden"
              />

              {/* drop zone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={handleDropZoneKeyDown}
                role="button"
                tabIndex={0}
                aria-label="选择或拖拽行程文件"
                className="flex h-44 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-slate-500 hover:bg-slate-100"
              >
                <div className="text-center text-muted-foreground">
                  {file ? (
                    <div className="flex items-center gap-2 text-primary">
                      <FileText className="h-5 w-5" />
                      <p className="font-medium">{file.name}</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-8 w-8 mb-2" />
                      <p className="text-base sm:text-lg">点击选择文件（或拖拽到此处）</p>
                      <p className="text-sm">支持 .pdf / .docx / .wps / .txt，最大 10MB</p>
                    </>
                  )}
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="h-11 w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <FileUp className="h-4 w-4 mr-2" />
                选择文件
              </Button>
            </TabsContent>

            {/* --- TEXT TAB --- */}
            <TabsContent value="text" className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  直接输入或粘贴行程文本（Word / WPS / PDF 内容均可粘贴）
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {textInput.length} 字
                </span>
              </div>
              <Textarea
                placeholder="在此输入行程文本，或从 Word / WPS / PDF 中复制后粘贴到此处...

示例：
第1天：北京 → 成都，飞行约3小时，下午游览宽窄巷子，海拔500m
第2天：成都 → 九寨沟，大巴8小时，海拔3200m，入住藏家民宿
..."
                value={textInput}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  setValidationError("");
                }}
                className="min-h-[160px] sm:min-h-[280px] font-mono text-sm leading-relaxed"
              />
              <p className="text-xs text-muted-foreground">
                提示：支持 Ctrl+V 粘贴。从文档中复制行程内容直接粘贴即可，系统将自动解析。
              </p>
            </TabsContent>
          </Tabs>

          {validationError && <p className="text-sm text-destructive">{validationError}</p>}
          {status === "error" && error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      {/* Guest Info */}
      <Card className="rounded-lg border-slate-200 shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-slate-50/80 px-4 py-3">
          <CardTitle className="text-base">客群信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4">
          <div>
            <label className="mb-2 block text-sm font-medium">年龄段</label>
            <Select value={ageGroup} onValueChange={setAgeGroup}>
              <SelectTrigger className="h-11" aria-label="年龄段">
                <SelectValue placeholder="请选择年龄段" />
              </SelectTrigger>
              <SelectContent>
                {AGE_GROUP_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">慢病标签（可多选）</label>
            <div className="flex flex-wrap gap-2">
              {HEALTH_TAG_OPTIONS.map((tag) => (
                <Badge
                  key={tag.value}
                  variant={healthTags.includes(tag.value) ? "default" : "outline"}
                  role="checkbox"
                  aria-checked={healthTags.includes(tag.value)}
                  tabIndex={0}
                  className="cursor-pointer px-4 py-2.5 text-sm min-h-[44px] flex items-center"
                  onClick={() => toggleTag(tag.value)}
                  onKeyDown={(e) => handleTagKeyDown(e, tag.value)}
                >
                  {tag.label}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSubmit} disabled={!hasContent} className="w-full" size="lg">
        {hasContent ? "开始分析" : tab === "file" ? "请先上传文件" : "请输入行程文本"}
      </Button>
    </div>
  );
}
