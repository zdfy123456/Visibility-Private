import { describe, it, expect } from "vitest";
import { cn } from "@/lib/utils";

describe("cn (class-name merge utility)", () => {
  it("merges class strings with proper spacing", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("resolves Tailwind conflicts (tailwind-merge)", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("filters falsy values", () => {
    expect(cn("base", false && "hidden", undefined, null, 0 && "zero")).toBe("base");
  });

  it("handles conditional classes", () => {
    const isActive = true;
    expect(cn("btn", isActive && "btn-active")).toBe("btn btn-active");
  });

  it("handles empty input", () => {
    expect(cn()).toBe("");
  });

  it("handles complex merged expressions", () => {
    expect(cn("text-sm font-medium", "text-lg", "font-bold")).toBe("text-lg font-bold");
  });
});
