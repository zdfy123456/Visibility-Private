import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@/tests/utils/test-utils";
import WordUploadPanel from "@/components/WordUploadPanel";
import { apiClient } from "@/lib/api";
import { createMockFile } from "@/tests/utils/mock-data";

vi.mock("@/lib/api", () => ({
  apiClient: {
    uploadInputText: vi.fn(),
    uploadInputFile: vi.fn(),
  },
}));

describe("WordUploadPanel", () => {
  const onParsed = vi.fn();
  const onError = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the drop zone", () => {
    render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByTestId("word-drop-zone")).toBeInTheDocument();
  });

  it("shows upload instructions", () => {
    render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByText(/拖拽 Word 文件到此处，或点击选择/)).toBeInTheDocument();
  });

  it("shows supported format hint with size limit", () => {
    render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByText(/\.docx \/ \.doc/)).toBeInTheDocument();
    expect(screen.getByText(/5MB/)).toBeInTheDocument();
  });

  it("has a hidden file input", () => {
    render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByTestId("word-file-input")).toBeInTheDocument();
  });

  it("has a select file button", () => {
    render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByTestId("word-select-btn")).toBeInTheDocument();
  });

  it("shows error for unsupported file type", async () => {
    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    const file = createMockFile("image.png", "image/png");
    const input = screen.getByTestId("word-file-input");
    await user.upload(input, file);
    expect(screen.getByText(/不支持的文件类型/)).toBeInTheDocument();
  });

  it("shows error for file that is too large", async () => {
    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    // create a file > 5MB
    const largeContent = new Array(6 * 1024 * 1024).fill("x").join("");
    const file = new File([largeContent], "large.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const input = screen.getByTestId("word-file-input");
    await user.upload(input, file);
    expect(screen.getByText(/文件过大/)).toBeInTheDocument();
  });

  it("accepts a valid .docx file and shows upload button", async () => {
    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    const file = createMockFile("itinerary.docx");
    const input = screen.getByTestId("word-file-input");
    await user.upload(input, file);
    expect(screen.getByText("itinerary.docx")).toBeInTheDocument();
    expect(screen.getByTestId("word-upload-btn")).toBeInTheDocument();
  });

  it("accepts a valid .doc file", async () => {
    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    const file = new File(["dummy content"], "legacy.doc", {
      type: "application/msword",
    });
    const input = screen.getByTestId("word-file-input");
    await user.upload(input, file);
    expect(screen.getByText("legacy.doc")).toBeInTheDocument();
  });

  it("calls onParsed on successful upload", async () => {
    const mockResult = {
      input_text: "Day 1: Arrival\nDay 2: Great Wall",
      file_name: "itinerary.docx",
      text_length: 33,
      source: "file" as const,
    };
    vi.mocked(apiClient.uploadInputFile).mockResolvedValueOnce({
      success: true,
      data: mockResult,
      error: null,
      meta: null,
    });

    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    const file = createMockFile("itinerary.docx");
    await user.upload(screen.getByTestId("word-file-input"), file);
    await user.click(screen.getByTestId("word-upload-btn"));

    await waitFor(() => {
      expect(onParsed).toHaveBeenCalledWith(mockResult);
    });
  });

  it("calls onError on failed upload", async () => {
    vi.mocked(apiClient.uploadInputFile).mockResolvedValueOnce({
      success: false,
      data: null,
      error: "文件解析失败",
      meta: null,
    });

    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    const file = createMockFile("broken.docx");
    await user.upload(screen.getByTestId("word-file-input"), file);
    await user.click(screen.getByTestId("word-upload-btn"));

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith("文件解析失败");
    });
  });

  it("clear button removes selected file", async () => {
    const { user } = render(<WordUploadPanel onParsed={onParsed} onError={onError} />);
    const file = createMockFile("itinerary.docx");
    await user.upload(screen.getByTestId("word-file-input"), file);
    expect(screen.getByText("itinerary.docx")).toBeInTheDocument();

    await user.click(screen.getByTestId("word-clear-btn"));
    expect(screen.queryByText("itinerary.docx")).not.toBeInTheDocument();
  });
});
