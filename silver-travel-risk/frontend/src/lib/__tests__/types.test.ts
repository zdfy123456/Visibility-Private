import { describe, it, expect } from "vitest";
import {
  RISK_COLORS,
  RISK_RING_COLORS,
  RISK_LEVEL_HEX,
  DIM_LABELS,
  DIM_COLORS,
  HEALTH_TAG_OPTIONS,
  AGE_GROUP_OPTIONS,
} from "@/lib/types";

describe("Type constants", () => {
  describe("RISK_COLORS", () => {
    it("maps all four risk levels to Tailwind classes", () => {
      expect(RISK_COLORS["可售"]).toBe("bg-risk-sellable");
      expect(RISK_COLORS["风险可控"]).toBe("bg-risk-controllable");
      expect(RISK_COLORS["高风险"]).toBe("bg-risk-high");
      expect(RISK_COLORS["不可售"]).toBe("bg-risk-unsellable");
    });
  });

  describe("RISK_RING_COLORS", () => {
    it("maps all four risk levels to ring classes", () => {
      expect(RISK_RING_COLORS["可售"]).toBe("ring-green-500");
      expect(RISK_RING_COLORS["风险可控"]).toBe("ring-yellow-500");
      expect(RISK_RING_COLORS["高风险"]).toBe("ring-orange-500");
      expect(RISK_RING_COLORS["不可售"]).toBe("ring-red-500");
    });
  });

  describe("RISK_LEVEL_HEX", () => {
    it("has valid hex colors for all levels", () => {
      for (const hex of Object.values(RISK_LEVEL_HEX)) {
        expect(hex).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    });

    it("maps 可售 to green", () => {
      expect(RISK_LEVEL_HEX["可售"]).toBe("#22c55e");
    });

    it("maps 不可售 to red", () => {
      expect(RISK_LEVEL_HEX["不可售"]).toBe("#ef4444");
    });
  });

  describe("DIM_LABELS", () => {
    it("has all 5 dimensions with Chinese labels", () => {
      expect(DIM_LABELS.physical).toBe("体力");
      expect(DIM_LABELS.medical).toBe("医疗");
      expect(DIM_LABELS.dignity).toBe("尊严");
      expect(DIM_LABELS.liability).toBe("责任");
      expect(DIM_LABELS.experience).toBe("体验");
    });

    it("has exactly 5 entries", () => {
      expect(Object.keys(DIM_LABELS)).toHaveLength(5);
    });
  });

  describe("DIM_COLORS", () => {
    it("has hex colors for all 5 dimensions", () => {
      expect(Object.keys(DIM_COLORS)).toHaveLength(5);
      for (const hex of Object.values(DIM_COLORS)) {
        expect(hex).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    });
  });

  describe("HEALTH_TAG_OPTIONS", () => {
    it("has exactly 6 tag options", () => {
      expect(HEALTH_TAG_OPTIONS).toHaveLength(6);
    });

    it("each option has value and label", () => {
      for (const opt of HEALTH_TAG_OPTIONS) {
        expect(opt).toHaveProperty("value");
        expect(opt).toHaveProperty("label");
        expect(typeof opt.value).toBe("string");
        expect(typeof opt.label).toBe("string");
      }
    });
  });

  describe("AGE_GROUP_OPTIONS", () => {
    it("has exactly 5 options", () => {
      expect(AGE_GROUP_OPTIONS).toHaveLength(5);
    });

    it("each option has value and label", () => {
      for (const opt of AGE_GROUP_OPTIONS) {
        expect(opt).toHaveProperty("value");
        expect(opt).toHaveProperty("label");
      }
    });

    it("has '80+' as the last option", () => {
      expect(AGE_GROUP_OPTIONS[4].value).toBe("80+");
    });
  });
});
