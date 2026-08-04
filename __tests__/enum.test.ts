import { describe, expect, it } from "@jest/globals";
import { EnumValidator } from "../src/schemas/enum/validator.js";

describe("EnumValidator", () => {
  // +-------------------+
  // | Basic validation  |
  // +-------------------+
  describe("string enum", () => {
    it("passes for valid string value", () => {
      const v = new EnumValidator(["a", "b", "c"] as const);
      expect(v.parse("a")).toEqual({ success: true, data: "a" });
      expect(v.parse("b")).toEqual({ success: true, data: "b" });
      expect(v.parse("c")).toEqual({ success: true, data: "c" });
    });

    it("fails for invalid string value", () => {
      const v = new EnumValidator(["a", "b", "c"] as const);
      const result = v.parse("d");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_enum_value");
      }
    });
  });

  describe("number enum", () => {
    it("passes for valid number value", () => {
      const v = new EnumValidator([1, 2, 3] as const);
      expect(v.parse(1)).toEqual({ success: true, data: 1 });
      expect(v.parse(2)).toEqual({ success: true, data: 2 });
    });

    it("fails for invalid number value", () => {
      const v = new EnumValidator([1, 2, 3] as const);
      expect(v.parse(4).success).toBe(false);
    });
  });

  describe("mixed enum", () => {
    it("passes for valid mixed values", () => {
      const v = new EnumValidator(["a", 1, "b", 2] as const);
      expect(v.parse("a").success).toBe(true);
      expect(v.parse(1).success).toBe(true);
      expect(v.parse("b").success).toBe(true);
      expect(v.parse(2).success).toBe(true);
    });

    it("fails for invalid value", () => {
      const v = new EnumValidator(["a", 1] as const);
      expect(v.parse("c").success).toBe(false);
      expect(v.parse(3).success).toBe(false);
    });
  });

  // +------------------+
  // | Constructor edge |
  // +------------------+
  describe("empty array throws", () => {
    it("throws when constructed with empty array", () => {
      expect(() => new EnumValidator([] as const)).toThrow(
        "Enum must have at least one element.",
      );
    });
  });

  // +------------------------------+
  // | Strict type checking         |
  // +------------------------------+
  describe("strict equality", () => {
    it("does not coerce string '1' to number 1", () => {
      const v = new EnumValidator([1, 2, 3] as const);
      expect(v.parse("1").success).toBe(false);
    });

    it("does not coerce number 1 to string '1'", () => {
      const v = new EnumValidator(["1", "2", "3"] as const);
      expect(v.parse(1).success).toBe(false);
    });
  });

  // +---------+
  // | default |
  // +---------+
  describe("default", () => {
    it("returns default for undefined", () => {
      const v = new EnumValidator(["a", "b"] as const).default("a");
      expect(v.parse(undefined)).toEqual({ success: true, data: "a" });
    });
  });

  // +----------+
  // | optional |
  // +----------+
  describe("optional", () => {
    it("returns undefined for undefined input", () => {
      const v = new EnumValidator(["a", "b"] as const).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });
  });

  // +----------+
  // | nullable |
  // +----------+
  describe("nullable", () => {
    it("returns null for null input", () => {
      const v = new EnumValidator(["a", "b"] as const).nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    it("creates a working clone", () => {
      const v = new EnumValidator(["x", "y"] as const);
      const c = v.clone();
      expect(c.parse("x")).toEqual({ success: true, data: "x" });
      expect(c.parse("z").success).toBe(false);
      expect(c).not.toBe(v);
    });

    it("preserves default", () => {
      const v = new EnumValidator(["a", "b"] as const).default("a");
      const c = v.clone();
      expect(c.parse(undefined)).toEqual({ success: true, data: "a" });
    });
  });
});
