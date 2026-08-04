import { describe, expect, it } from "@jest/globals";
import { UnionValidator } from "../src/schemas/union/validator.js";
import { StringValidator } from "../src/schemas/string/validator.js";
import { NumberValidator } from "../src/schemas/number/validator.js";
import { BooleanValidator } from "../src/schemas/boolean/validator.js";

describe("UnionValidator", () => {
  // +-------------------+
  // | Basic matching    |
  // +-------------------+
  describe("basic matching", () => {
    it("matches the first validator that succeeds", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      expect(v.parse("hello")).toEqual({ success: true, data: "hello" });
      expect(v.parse(42)).toEqual({ success: true, data: 42 });
    });

    it("returns first match (priority order)", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      // String matches first for string input
      expect(v.parse("hello")).toEqual({ success: true, data: "hello" });
    });

    it("fails when no validator matches", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse(true);
      expect(result.success).toBe(false);
    });

    it("accumulates issues from all validators on failure", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse(true);
      expect(result.success).toBe(false);
      if (!result.success) {
        // Should have issues from both validators
        expect(result.issues.length).toBeGreaterThanOrEqual(2);
      }
    });

    it("single validator union works", () => {
      const v = new UnionValidator([new StringValidator()] as const);
      expect(v.parse("hello").success).toBe(true);
      expect(v.parse(42).success).toBe(false);
    });
  });

  // +------------------+
  // | Constructor edge |
  // +------------------+
  describe("constructor", () => {
    it("throws on empty array", () => {
      expect(() => new UnionValidator([] as any)).toThrow(
        "[UnionValidator] Must provide at least one validator.",
      );
    });

    it("throws on non-array", () => {
      expect(() => new UnionValidator(null as any)).toThrow(
        "[UnionValidator] Must provide at least one validator.",
      );
    });
  });

  // +-----------------------------------------------------+
  // | first-match-wins with overlapping coerce validators  |
  // +-----------------------------------------------------+
  describe("first-match-wins with coerce", () => {
    it("coerced number wins over string when first", () => {
      const v = new UnionValidator([
        new NumberValidator().coerce(),
        new StringValidator(),
      ] as const);
      // "42" can be coerced to number 42 by NumberValidator.coerce()
      const result = v.parse("42");
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe(42);
      }
    });

    it("string wins when number validator is second and input is non-numeric", () => {
      const v = new UnionValidator([
        new NumberValidator(),
        new StringValidator(),
      ] as const);
      const result = v.parse("hello");
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBe("hello");
      }
    });
  });

  // +-----+
  // | pre |
  // +-----+
  describe("pre / refine / post", () => {
    it("supports pre hook on union", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).pre((value) =>
        typeof value === "boolean" ? String(value) : value,
      );
      expect(v.parse(true)).toEqual({ success: true, data: "true" });
    });

    it("supports refine on union result", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).refine((value) => {
        if (typeof value === "number" && value < 0) {
          return {
            success: false,
            issues: [
              { code: "custom", message: "Must be non-negative", path: "" },
            ],
          };
        }
        return { success: true, data: value };
      });
      expect(v.parse("hello").success).toBe(true);
      expect(v.parse(42).success).toBe(true);
      expect(v.parse(-1).success).toBe(false);
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    it("creates a working clone", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const c = v.clone();
      expect(c.parse("hello").success).toBe(true);
      expect(c.parse(42).success).toBe(true);
      expect(c.parse(true).success).toBe(false);
      expect(c).not.toBe(v);
    });

    it("preserves validators", () => {
      const v = new UnionValidator([
        new StringValidator().minLength(3),
      ] as const);
      const c = v.clone();
      expect(c.parse("hi").success).toBe(false);
      expect(c.parse("hello").success).toBe(true);
    });
  });

  // +----------+
  // | optional |
  // +----------+
  describe("optional / nullable", () => {
    it("optional returns undefined for undefined", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });

    it("nullable returns null for null", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });
  });

  // +---------+
  // | default |
  // +---------+
  describe("default()", () => {
    it("returns default for undefined", () => {
      const v = new UnionValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).default("fallback" as any);
      expect(v.parse(undefined)).toEqual({ success: true, data: "fallback" });
    });
  });
});
