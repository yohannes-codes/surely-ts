import { ArrayValidator } from "../src/schemas/array/validator";
import { NumberValidator } from "../src/schemas/number/validator";
import { StringValidator } from "../src/schemas/string/validator";
import { BooleanValidator } from "../src/schemas/boolean/validator";

describe("ArrayValidator", () => {
  // +-----------+
  // | Normalize |
  // +-----------+
  describe("normalize (strict)", () => {
    it("accepts arrays", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse([1, 2, 3]).success).toBe(true);
    });

    it("accepts empty arrays", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse([])).toEqual({ success: true, data: [] });
    });

    it("rejects strings", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse("1,2,3").success).toBe(false);
    });

    it("rejects numbers", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse(42).success).toBe(false);
    });

    it("rejects objects", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse({}).success).toBe(false);
    });

    it("rejects null", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse(null).success).toBe(false);
    });
  });

  describe("normalize (coerce)", () => {
    it("coerces comma-separated string to array", () => {
      const v = new ArrayValidator(new StringValidator()).coerce();
      expect(v.parse("a,b,c")).toEqual({
        success: true,
        data: ["a", "b", "c"],
      });
    });

    it("trims items when coercing string", () => {
      const v = new ArrayValidator(new StringValidator()).coerce();
      expect(v.parse("a , b , c")).toEqual({
        success: true,
        data: ["a", "b", "c"],
      });
    });

    it("uses custom separator", () => {
      const v = new ArrayValidator(new StringValidator())
        .coerce()
        .separator("|");
      expect(v.parse("a|b|c")).toEqual({
        success: true,
        data: ["a", "b", "c"],
      });
    });

    it("uses regex separator", () => {
      const v = new ArrayValidator(new StringValidator())
        .coerce()
        .separator(/[;|]/);
      expect(v.parse("a;b|c")).toEqual({
        success: true,
        data: ["a", "b", "c"],
      });
    });

    it("rejects non-string non-array even with coerce", () => {
      const v = new ArrayValidator(new NumberValidator()).coerce();
      expect(v.parse(42).success).toBe(false);
    });
  });

  // +------------+
  // | Transforms |
  // +------------+
  describe("compact()", () => {
    it("removes null and undefined items", () => {
      const v = new ArrayValidator(new StringValidator()).compact();
      // With compact on, null/undefined are removed before item validation
      expect(v.parse(["a", null, "b", undefined, "c"])).toEqual({
        success: true,
        data: ["a", "b", "c"],
      });
    });

    it("no-op on array without null/undefined", () => {
      const v = new ArrayValidator(new NumberValidator()).compact();
      expect(v.parse([1, 2, 3])).toEqual({ success: true, data: [1, 2, 3] });
    });
  });

  // +-------------------+
  // | Item validation   |
  // +-------------------+
  describe("item validation", () => {
    it("validates each item against inner validator", () => {
      const v = new ArrayValidator(new NumberValidator());
      expect(v.parse([1, 2, 3]).success).toBe(true);
    });

    it("fails when any item is invalid", () => {
      const v = new ArrayValidator(new NumberValidator());
      const result = v.parse([1, "two", 3]);
      expect(result.success).toBe(false);
    });

    it("includes indexed path in issues", () => {
      const v = new ArrayValidator(new NumberValidator());
      const result = v.parse([1, "bad", 3]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("1");
      }
    });

    it("includes base path with index", () => {
      const v = new ArrayValidator(new NumberValidator());
      const result = v.parse([1, "bad"], { path: "items", abortEarly: false });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("items.1");
      }
    });

    it("collects issues from multiple invalid items", () => {
      const v = new ArrayValidator(new NumberValidator());
      const result = v.parse(["a", "b", "c"]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(3);
      }
    });
  });

  // +--------+
  // | Checks |
  // +--------+
  describe("minLength()", () => {
    it("passes when length >= min", () => {
      const v = new ArrayValidator(new NumberValidator()).minLength(2);
      expect(v.parse([1, 2]).success).toBe(true);
    });

    it("fails when length < min", () => {
      const v = new ArrayValidator(new NumberValidator()).minLength(2);
      expect(v.parse([1]).success).toBe(false);
    });
  });

  describe("maxLength()", () => {
    it("passes when length <= max", () => {
      const v = new ArrayValidator(new NumberValidator()).maxLength(3);
      expect(v.parse([1, 2, 3]).success).toBe(true);
    });

    it("fails when length > max", () => {
      const v = new ArrayValidator(new NumberValidator()).maxLength(2);
      expect(v.parse([1, 2, 3]).success).toBe(false);
    });
  });

  describe("length()", () => {
    it("passes when length is exact", () => {
      const v = new ArrayValidator(new NumberValidator()).length(3);
      expect(v.parse([1, 2, 3]).success).toBe(true);
    });

    it("fails when length differs", () => {
      const v = new ArrayValidator(new NumberValidator()).length(3);
      expect(v.parse([1, 2]).success).toBe(false);
      expect(v.parse([1, 2, 3, 4]).success).toBe(false);
    });
  });

  describe("nonEmpty()", () => {
    it("passes for non-empty arrays", () => {
      const v = new ArrayValidator(new NumberValidator()).nonEmpty();
      expect(v.parse([1]).success).toBe(true);
    });

    it("fails for empty arrays", () => {
      const v = new ArrayValidator(new NumberValidator()).nonEmpty();
      expect(v.parse([]).success).toBe(false);
    });
  });

  describe("distinct()", () => {
    it("passes for distinct items", () => {
      const v = new ArrayValidator(new NumberValidator()).distinct();
      expect(v.parse([1, 2, 3]).success).toBe(true);
    });

    it("fails for duplicate items", () => {
      const v = new ArrayValidator(new NumberValidator()).distinct();
      const result = v.parse([1, 2, 2, 3]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_array_distinct");
      }
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("stops on first item failure when abortEarly is true", () => {
      const v = new ArrayValidator(new NumberValidator());
      const result = v.parse(["a", "b", "c"], { path: "", abortEarly: true });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("stops on first check failure when abortEarly is true", () => {
      const v = new ArrayValidator(new NumberValidator())
        .minLength(5)
        .maxLength(1);
      const result = v.parse([1, 2, 3], { path: "", abortEarly: true });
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
    it("preserves item validator", () => {
      const v = new ArrayValidator(new NumberValidator().positive());
      const c = v.clone();
      expect(c.parse([1, 2, 3]).success).toBe(true);
      expect(c.parse([1, -2, 3]).success).toBe(false);
    });

    it("preserves compact", () => {
      const v = new ArrayValidator(new StringValidator()).compact();
      const c = v.clone();
      expect(c.parse(["a", null, "b"])).toEqual({
        success: true,
        data: ["a", "b"],
      });
    });

    it("preserves separator", () => {
      const v = new ArrayValidator(new StringValidator())
        .coerce()
        .separator("|");
      const c = v.clone();
      expect(c.parse("a|b")).toEqual({ success: true, data: ["a", "b"] });
    });

    it("preserves minLength", () => {
      const v = new ArrayValidator(new NumberValidator()).minLength(2);
      const c = v.clone();
      expect(c.parse([1]).success).toBe(false);
    });

    it("preserves maxLength", () => {
      const v = new ArrayValidator(new NumberValidator()).maxLength(2);
      const c = v.clone();
      expect(c.parse([1, 2, 3]).success).toBe(false);
    });

    it("preserves length", () => {
      const v = new ArrayValidator(new NumberValidator()).length(2);
      const c = v.clone();
      expect(c.parse([1, 2]).success).toBe(true);
      expect(c.parse([1]).success).toBe(false);
    });

    it("preserves distinct", () => {
      const v = new ArrayValidator(new NumberValidator()).distinct();
      const c = v.clone();
      expect(c.parse([1, 1]).success).toBe(false);
    });

    it("is independent from original", () => {
      const v = new ArrayValidator(new NumberValidator());
      const c = v.clone();
      c.minLength(5);
      expect(v.parse([1]).success).toBe(true);
      expect(c.parse([1]).success).toBe(false);
    });
  });

  // +----------+
  // | optional |
  // +----------+
  describe("optional / nullable / optionalAndNullable", () => {
    it("optional returns undefined for undefined", () => {
      const v = new ArrayValidator(new NumberValidator()).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });

    it("nullable returns null for null", () => {
      const v = new ArrayValidator(new NumberValidator()).nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });

    it("optionalAndNullable handles both", () => {
      const v = new ArrayValidator(new NumberValidator()).optionalAndNullable();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });
  });
});
