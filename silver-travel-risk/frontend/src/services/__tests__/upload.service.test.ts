import { describe, it, expect, beforeEach } from "vitest";
import { UploadService, textToFile } from "@/services/upload.service";
import { createMockFile } from "@/tests/utils/mock-data";
import { server } from "@/tests/mocks/server";
import { http, HttpResponse } from "msw";

const API = "http://localhost:8000";

describe("UploadService", () => {
  let service: UploadService;

  beforeEach(() => {
    service = new UploadService();
    server.resetHandlers();
  });

  describe("validateFile", () => {
    it("rejects files with unsupported extensions", async () => {
      const file = createMockFile("image.png", "fake", "image/png");
      const result = await service.upload({ file, ageGroup: "66-70", healthTags: [] });
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toMatch(/不支持的文件类型/);
    });

    it("rejects empty files", async () => {
      const file = createMockFile(
        "empty.docx",
        "",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
      const result = await service.upload({ file, ageGroup: "66-70", healthTags: [] });
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toMatch(/文件为空/);
    });

    it("rejects files larger than 10MB", async () => {
      const large = new Uint8Array(11 * 1024 * 1024);
      const file = new File([large], "big.pdf", { type: "application/pdf" });
      const result = await service.upload({ file, ageGroup: "66-70", healthTags: [] });
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toMatch(/文件过大/);
    });

    it("accepts valid .docx files", async () => {
      const file = createMockFile();
      const result = await service.upload({ file, ageGroup: "66-70", healthTags: ["高血压"] });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.itinerary_id).toBe("test-itinerary-001");
        expect(result.data.status).toBe("processing");
      }
    });

    it("accepts valid .pdf files", async () => {
      const file = createMockFile("scan.pdf", "content", "application/pdf");
      const result = await service.upload({ file, ageGroup: "71-75", healthTags: [] });
      expect(result.ok).toBe(true);
    });

    it("accepts valid .txt files", async () => {
      const file = createMockFile("notes.txt", "行程文本", "text/plain");
      const result = await service.upload({ file, ageGroup: "60-65", healthTags: [] });
      expect(result.ok).toBe(true);
    });
  });

  describe("uploadAndAssess", () => {
    it("returns data on success", async () => {
      const file = createMockFile();
      const result = await service.uploadAndAssess({
        file,
        ageGroup: "66-70",
        healthTags: ["高血压"],
      });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data.risk_level).toBe("高风险");
      }
    });

    it("returns error on API failure", async () => {
      server.use(
        http.post(`${API}/api/risk-analysis/upload-and-assess`, () =>
          HttpResponse.json(
            { success: false, data: null, error: "服务器错误", meta: null },
            { status: 500 }
          )
        )
      );
      const file = createMockFile();
      const result = await service.uploadAndAssess({ file, ageGroup: "66-70", healthTags: [] });
      expect(result.ok).toBe(false);
      expect(result.ok ? null : result.error).toMatch(/服务器错误/);
    });
  });

  describe("textToFile", () => {
    it("creates a File from text content", () => {
      const file = textToFile("第1天：北京 → 成都");
      expect(file).toBeInstanceOf(File);
      expect(file.name).toBe("行程文本输入.txt");
      expect(file.type).toBe("text/plain;charset=utf-8");
    });

    it("accepts a custom filename", () => {
      const file = textToFile("content", "custom.txt");
      expect(file.name).toBe("custom.txt");
    });
  });
});
