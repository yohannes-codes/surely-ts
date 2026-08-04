import { describe, expect, it } from "@jest/globals";
import { TupleValidator } from "../src/schemas/tuple/validator.js";
import { NumberValidator } from "../src/schemas/number/validator.js";
import { StringValidator } from "../src/schemas/string/validator.js";
import { BooleanValidator } from "../src/schemas/boolean/validator.js";

describe("TupleValidator", () => {
  // +-------------------+
  // | Fixed-length      |
  // +-------------------+
  describe("fixed-length validation", () => {
    it("accepts correct length tuple", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      expect(v.parse(["hello", 42])).toEqual({
        success: true,
        data: ["hello", 42],
      });
    });

    it("fails when too few items", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse(["hello"]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_tuple_length");
      }
    });

    it("fails when too many items", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse(["hello", 42, true]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_tuple_length");
      }
    });

    it("accepts empty tuple", () => {
      const v = new TupleValidator([] as const);
      expect(v.parse([])).toEqual({ success: true, data: [] });
    });
  });

  // +------------------------+
  // | Per-position validation |
  // +------------------------+
  describe("per-position validation", () => {
    it("validates each position with its validator", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
        new BooleanValidator(),
      ] as const);
      expect(v.parse(["hello", 42, true]).success).toBe(true);
    });

    it("fails when a position has wrong type", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse([123, "hello"]);
      expect(result.success).toBe(false);
    });

    it("includes indexed path in issues", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse(["hello", "not-a-number"]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("1");
      }
    });

    it("includes base path with index", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const result = v.parse(["hello", "bad"], {
        path: "tuple",
        abortEarly: false,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("tuple.1");
      }
    });

    it("collects issues from multiple positions", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
        new BooleanValidator(),
      ] as const);
      const result = v.parse([123, "bad", "bad"]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(3);
      }
    });
  });

  // +--------+
  // | rest() |
  // +--------+
  describe("rest()", () => {
    it("allows extra elements validated by rest validator", () => {
      const v = new TupleValidator([new StringValidator()] as const).rest(
        new NumberValidator(),
      );
      expect(v.parse(["hello", 1, 2, 3])).toEqual({
        success: true,
        data: ["hello", 1, 2, 3],
      });
    });

    it("requires at least the fixed items with rest", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).rest(new BooleanValidator());
      expect(v.parse(["hello"]).success).toBe(false);
    });

    it("accepts exactly the fixed items with rest", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const).rest(new BooleanValidator());
      expect(v.parse(["hello", 42]).success).toBe(true);
    });

    it("validates rest elements against rest validator", () => {
      const v = new TupleValidator([new StringValidator()] as const).rest(
        new NumberValidator(),
      );
      const result = v.parse(["hello", 1, "not-a-number"]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("2");
      }
    });

    it("throws on double rest()", () => {
      const v = new TupleValidator([new StringValidator()] as const).rest(
        new NumberValidator(),
      );
      expect(() => v.rest(new BooleanValidator())).toThrow(
        "Rest validator is already defined.",
      );
    });
  });

  // +--------+
  // | coerce |
  // +--------+
  describe("coerce", () => {
    it("coerces comma-separated string to tuple", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new StringValidator(),
      ] as const).coerce();
      expect(v.parse("a,b")).toEqual({ success: true, data: ["a", "b"] });
    });

    it("trims items when coercing", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new StringValidator(),
      ] as const).coerce();
      expect(v.parse("a , b")).toEqual({ success: true, data: ["a", "b"] });
    });

    it("uses custom separator", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new StringValidator(),
      ] as const)
        .coerce()
        .separator("|");
      expect(v.parse("a|b")).toEqual({ success: true, data: ["a", "b"] });
    });
  });

  // +-----------+
  // | normalize |
  // +-----------+
  describe("normalize", () => {
    it("rejects non-array non-string", () => {
      const v = new TupleValidator([new NumberValidator()] as const);
      expect(v.parse(42).success).toBe(false);
    });

    it("rejects non-array even with coerce (non-string)", () => {
      const v = new TupleValidator([new NumberValidator()] as const).coerce();
      expect(v.parse(42).success).toBe(false);
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("returns first issue when abortEarly is true", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
        new BooleanValidator(),
      ] as const);
      const result = v.parse([123, "bad", "bad"], {
        path: "",
        abortEarly: true,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("returns first rest issue when abortEarly is true", () => {
      const v = new TupleValidator([new StringValidator()] as const).rest(
        new NumberValidator(),
      );
      const result = v.parse(["hello", "bad1", "bad2"], {
        path: "",
        abortEarly: true,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    it("creates a working clone", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new NumberValidator(),
      ] as const);
      const c = v.clone();
      expect(c.parse(["hello", 42]).success).toBe(true);
      expect(c).not.toBe(v);
    });

    it("preserves separator", () => {
      const v = new TupleValidator([
        new StringValidator(),
        new StringValidator(),
      ] as const)
        .coerce()
        .separator("|");
      const c = v.clone();
      expect(c.parse("a|b")).toEqual({ success: true, data: ["a", "b"] });
    });

    it("preserves rest", () => {
      const v = new TupleValidator([new StringValidator()] as const).rest(
        new NumberValidator(),
      );
      const c = v.clone();
      expect(c.parse(["hello", 1, 2]).success).toBe(true);
    });
  });

  // +----------+
  // | optional |
  // +----------+
  describe("optional / nullable", () => {
    it("optional returns undefined for undefined", () => {
      const v = new TupleValidator([new NumberValidator()] as const).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });

    it("nullable returns null for null", () => {
      const v = new TupleValidator([new NumberValidator()] as const).nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });
  });
});
