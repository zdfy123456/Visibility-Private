"use client";

import { useState, useCallback } from "react";
import { FileText, Send, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api";
import type { UploadInputResult } from "@/lib/types";

interface TextInputPanelProps {
  onParsed: (result: UploadInputResult) => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

export default function TextInputPanel({
  onParsed,
  onError,
  disabled = false,
}: TextInputPanelProps) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const charCount = text.length;
  const canSubmit = text.trim().length > 0 && !isSubmitting && !disabled;

  const handleSubmit = useCallback(async () => {
    if (!text.trim()) return;
    setIsSubmitting(true);
    try {
      const resp = await apiClient.uploadInputText(text.trim());
      if (resp.success && resp.data) {
        onParsed(resp.data);
      } else {
        onError(resp.error ?? "提交失败");
      }
    } catch {
      onError("网络连接失败");
    } finally {
      setIsSubmitting(false);
    }
  }, [text, onParsed, onError]);

  const handleClear = useCallback(() => {
    setText("");
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-muted-foreground" />
          文本输入
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Textarea
            placeholder="在此粘贴或输入行程文本...&#10;&#10;示例：&#10;第1天: 北京出发，乘高铁前往上海，入住酒店&#10;第2天: 游览外滩、豫园，下午自由活动"
            className="min-h-[200px] resize-y"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled || isSubmitting}
            data-testid="text-input-area"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {charCount} 字符
            {charCount > 10000 && <span className="ml-1 text-amber-600">(建议分段提交)</span>}
          </span>
          <div className="flex gap-2">
            {text && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={disabled || isSubmitting}
                data-testid="text-clear-btn"
              >
                <Trash2 className="mr-1 h-4 w-4" />
                清空
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!canSubmit}
              data-testid="text-submit-btn"
            >
              <Send className="mr-1 h-4 w-4" />
              {isSubmitting ? "提交中..." : "提交文本"}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">提示：Ctrl+Enter 快速提交</p>
      </CardContent>
    </Card>
  );
}
