"""Upload input schemas — text / Word file → unified response."""

from __future__ import annotations

from pydantic import BaseModel, Field


class UploadInputResponse(BaseModel):
    """POST /api/upload-input 成功响应 data 字段."""

    input_text: str = Field(..., description="解析后的纯文本内容")
    file_name: str | None = Field(default=None, description="原始文件名 (仅文件上传时有值)")
    text_length: int = Field(default=0, description="文本字符数")
    source: str = Field(default="text", description="输入来源: text / file")


class UploadInputRequest(BaseModel):
    """POST /api/upload-input 请求体 (JSON body 模式, 用于纯文本)."""

    input_text: str = Field(..., min_length=1, description="行程文本内容")
