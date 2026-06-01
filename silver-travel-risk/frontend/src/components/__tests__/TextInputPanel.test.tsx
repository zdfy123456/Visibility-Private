import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@/tests/utils/test-utils";
import TextInputPanel from "@/components/TextInputPanel";
import { apiClient } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  apiClient: {
    uploadInputText: vi.fn(),
    uploadInputFile: vi.fn(),
  },
}));

describe("TextInputPanel", () => {
  const onParsed = vi.fn();
  const onError = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the textarea", () => {
    render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByTestId("text-input-area")).toBeInTheDocument();
  });

  it("shows character count", () => {
    render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByText("0 字符")).toBeInTheDocument();
  });

  it("submit button is disabled when text is empty", () => {
    render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    expect(screen.getByTestId("text-submit-btn")).toBeDisabled();
  });

  it("clear button is not visible when text is empty", () => {
    render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    expect(screen.queryByTestId("text-clear-btn")).not.toBeInTheDocument();
  });

  it("submit button becomes enabled when text is entered", async () => {
    const { user } = render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    const textarea = screen.getByTestId("text-input-area");
    await user.type(textarea, "Day 1: Arrival");
    expect(screen.getByTestId("text-submit-btn")).toBeEnabled();
  });

  it("calls onParsed on successful submit", async () => {
    const mockResult = {
      input_text: "Day 1: Arrival",
      file_name: null,
      text_length: 14,
      source: "text" as const,
    };
    vi.mocked(apiClient.uploadInputText).mockResolvedValueOnce({
      success: true,
      data: mockResult,
      error: null,
      meta: null,
    });

    const { user } = render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    await user.type(screen.getByTestId("text-input-area"), "Day 1: Arrival");
    await user.click(screen.getByTestId("text-submit-btn"));

    await waitFor(() => {
      expect(onParsed).toHaveBeenCalledWith(mockResult);
    });
  });

  it("calls onError on failed submit", async () => {
    vi.mocked(apiClient.uploadInputText).mockResolvedValueOnce({
      success: false,
      data: null,
      error: "提交失败",
      meta: null,
    });

    const { user } = render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    await user.type(screen.getByTestId("text-input-area"), "test");
    await user.click(screen.getByTestId("text-submit-btn"));

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith("提交失败");
    });
  });

  it("clears text when clear button is clicked", async () => {
    const { user } = render(<TextInputPanel onParsed={onParsed} onError={onError} />);
    const textarea = screen.getByTestId("text-input-area");
    await user.type(textarea, "test");
    await user.click(screen.getByTestId("text-clear-btn"));
    expect(textarea).toHaveValue("");
  });

  it("disables interaction when disabled prop is true", () => {
    render(<TextInputPanel onParsed={onParsed} onError={onError} disabled />);
    expect(screen.getByTestId("text-input-area")).toBeDisabled();
  });
});
