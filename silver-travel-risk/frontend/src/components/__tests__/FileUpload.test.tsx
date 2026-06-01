import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor } from "@/tests/utils/test-utils";
import FileUpload from "@/features/assessment/FileUpload";
import { createMockFile } from "@/tests/utils/mock-data";
import { server } from "@/tests/mocks/server";

describe("FileUpload", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  /* helper: find the hidden file input and upload */
  function getFileInput(): HTMLInputElement {
    const input = document.querySelector('input[type="file"]');
    if (!input) throw new Error("file input not found");
    return input as HTMLInputElement;
  }

  describe("file tab", () => {
    it("renders the drop zone with instructions", () => {
      render(<FileUpload />);
      expect(screen.getByText(/点击选择文件（或拖拽到此处）/)).toBeInTheDocument();
    });

    it("renders the choose-file button", () => {
      render(<FileUpload />);
      expect(screen.getByRole("button", { name: /选择文件/ })).toBeInTheDocument();
    });

    it("shows supported file formats hint", () => {
      render(<FileUpload />);
      expect(screen.getByText(/\.pdf \/ \.docx \/ \.wps \/ \.txt/)).toBeInTheDocument();
    });

    it("accepts a valid .docx file", async () => {
      const { user } = render(<FileUpload />);
      const file = createMockFile("行程.docx");
      await user.upload(getFileInput(), file);
      expect(screen.getByText("行程.docx")).toBeInTheDocument();
    });
  });

  describe("text tab", () => {
    it("switches to text tab and shows textarea", async () => {
      const { user } = render(<FileUpload />);
      await user.click(screen.getByText("文字输入"));
      expect(screen.getByPlaceholderText(/在此输入行程文本/)).toBeInTheDocument();
    });

    it("shows character count in text tab", async () => {
      const { user } = render(<FileUpload />);
      await user.click(screen.getByText("文字输入"));
      const textarea = screen.getByPlaceholderText(/在此输入行程文本/);
      await user.type(textarea, "第1天");
      expect(screen.getByText(/3 字/)).toBeInTheDocument();
    });
  });

  describe("age group selector", () => {
    it("renders age group label and trigger", () => {
      render(<FileUpload />);
      expect(screen.getByText("年龄段")).toBeInTheDocument();
      expect(screen.getByText("请选择年龄段")).toBeInTheDocument();
    });
  });

  describe("health tags", () => {
    it("renders all 6 health tags", () => {
      render(<FileUpload />);
      expect(screen.getByText("心脏病")).toBeInTheDocument();
      expect(screen.getByText("高血压")).toBeInTheDocument();
      expect(screen.getByText("糖尿病")).toBeInTheDocument();
      expect(screen.getByText("关节炎")).toBeInTheDocument();
      expect(screen.getByText("呼吸系统疾病")).toBeInTheDocument();
      expect(screen.getByText("骨质疏松")).toBeInTheDocument();
    });
  });

  describe("submit button", () => {
    it("is disabled when no content", () => {
      render(<FileUpload />);
      const btn = screen.getByRole("button", { name: /请先上传文件/ });
      expect(btn).toBeDisabled();
    });

    it("enables when a file is selected", async () => {
      const { user } = render(<FileUpload />);
      await user.upload(getFileInput(), createMockFile());
      expect(screen.getByRole("button", { name: "开始分析" })).toBeEnabled();
    });

    it("enables when text is entered in text tab", async () => {
      const { user } = render(<FileUpload />);
      await user.click(screen.getByText("文字输入"));
      const textarea = screen.getByPlaceholderText(/在此输入行程文本/);
      await user.type(textarea, "第1天：北京 → 成都，飞行约3小时，下午游览宽窄巷子");
      expect(screen.getByRole("button", { name: "开始分析" })).toBeEnabled();
    });
  });

  describe("processing state transitions to ProcessingStatus", () => {
    it("shows ProcessingStatus after clicking submit with a file", async () => {
      const { user } = render(<FileUpload />);
      await user.upload(getFileInput(), createMockFile());
      const submitBtn = screen.getByRole("button", { name: "开始分析" });
      await user.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByText(/正在处理|处理出错|评估完成/)).toBeInTheDocument();
      });
    });
  });
});
