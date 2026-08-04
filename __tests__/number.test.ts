import { describe, expect, it } from "@jest/globals";
import { NumberValidator } from "../src/schemas/number/validator.js";

describe("NumberValidator", () => {
  // +-----------+
  // | Normalize |
  // +-----------+
  describe("normalize (strict)", () => {
    it("accepts integers", () => {
      expect(new NumberValidator().parse(42)).toEqual({
        success: true,
        data: 42,
      });
    });

    it("accepts floats", () => {
      expect(new NumberValidator().parse(3.14)).toEqual({
        success: true,
        data: 3.14,
      });
    });

    it("accepts negative numbers", () => {
      expect(new NumberValidator().parse(-10)).toEqual({
        success: true,
        data: -10,
      });
    });

    it("accepts 0", () => {
      expect(new NumberValidator().parse(0)).toEqual({
        success: true,
        data: 0,
      });
    });

    it("rejects strings", () => {
      expect(new NumberValidator().parse("42").success).toBe(false);
    });

    it("rejects booleans", () => {
      expect(new NumberValidator().parse(true).success).toBe(false);
    });

    it("rejects objects", () => {
      expect(new NumberValidator().parse({}).success).toBe(false);
    });

    it("rejects null", () => {
      expect(new NumberValidator().parse(null).success).toBe(false);
    });
  });

  describe("normalize (coerce)", () => {
    const v = () => new NumberValidator().coerce();

    it('coerces "42" to 42', () => {
      expect(v().parse("42")).toEqual({ success: true, data: 42 });
    });

    it('coerces " 3.14 " (trimmed) to 3.14', () => {
      expect(v().parse(" 3.14 ")).toEqual({ success: true, data: 3.14 });
    });

    it('coerces "-10" to -10', () => {
      expect(v().parse("-10")).toEqual({ success: true, data: -10 });
    });

    it('rejects "abc" even with coerce', () => {
      expect(v().parse("abc").success).toBe(false);
    });

    it('rejects "" even with coerce', () => {
      expect(v().parse("").success).toBe(false);
    });

    it("rejects booleans even with coerce", () => {
      expect(v().parse(true).success).toBe(false);
    });
  });

  // +------------+
  // | Transforms |
  // +------------+
  describe("round()", () => {
    it("rounds 1.5 to 2", () => {
      expect(new NumberValidator().round().parse(1.5)).toEqual({
        success: true,
        data: 2,
      });
    });

    it("rounds 1.4 to 1", () => {
      expect(new NumberValidator().round().parse(1.4)).toEqual({
        success: true,
        data: 1,
      });
    });

    it("rounds -1.5 to -1", () => {
      expect(new NumberValidator().round().parse(-1.5)).toEqual({
        success: true,
        data: -1,
      });
    });
  });

  describe("floor()", () => {
    it("floors 1.9 to 1", () => {
      expect(new NumberValidator().floor().parse(1.9)).toEqual({
        success: true,
        data: 1,
      });
    });

    it("floors -1.1 to -2", () => {
      expect(new NumberValidator().floor().parse(-1.1)).toEqual({
        success: true,
        data: -2,
      });
    });
  });

  describe("ceil()", () => {
    it("ceils 1.1 to 2", () => {
      expect(new NumberValidator().ceil().parse(1.1)).toEqual({
        success: true,
        data: 2,
      });
    });

    it("ceils -1.9 to -1", () => {
      expect(new NumberValidator().ceil().parse(-1.9)).toEqual({
        success: true,
        data: -1,
      });
    });
  });

  describe("roundMode()", () => {
    it("accepts 'round' mode", () => {
      expect(new NumberValidator().roundMode("round").parse(1.5)).toEqual({
        success: true,
        data: 2,
      });
    });

    it("accepts 'floor' mode", () => {
      expect(new NumberValidator().roundMode("floor").parse(1.9)).toEqual({
        success: true,
        data: 1,
      });
    });

    it("accepts 'ceil' mode", () => {
      expect(new NumberValidator().roundMode("ceil").parse(1.1)).toEqual({
        success: true,
        data: 2,
      });
    });
  });

  describe("clamp()", () => {
    it("clamps below min to min", () => {
      expect(new NumberValidator().clamp(0, 10).parse(-5)).toEqual({
        success: true,
        data: 0,
      });
    });

    it("clamps above max to max", () => {
      expect(new NumberValidator().clamp(0, 10).parse(15)).toEqual({
        success: true,
        data: 10,
      });
    });

    it("keeps value in range", () => {
      expect(new NumberValidator().clamp(0, 10).parse(5)).toEqual({
        success: true,
        data: 5,
      });
    });

    it("throws when min > max", () => {
      expect(() => new NumberValidator().clamp(10, 0)).toThrow();
    });
  });

  describe("clampMin()", () => {
    it("clamps below min to min", () => {
      expect(new NumberValidator().clampMin(0).parse(-5)).toEqual({
        success: true,
        data: 0,
      });
    });

    it("keeps value above min", () => {
      expect(new NumberValidator().clampMin(0).parse(5)).toEqual({
        success: true,
        data: 5,
      });
    });
  });

  describe("clampMax()", () => {
    it("clamps above max to max", () => {
      expect(new NumberValidator().clampMax(10).parse(15)).toEqual({
        success: true,
        data: 10,
      });
    });

    it("keeps value below max", () => {
      expect(new NumberValidator().clampMax(10).parse(5)).toEqual({
        success: true,
        data: 5,
      });
    });
  });

  // +--------+
  // | Checks |
  // +--------+
  describe("lt()", () => {
    it("passes when value < exclusive max", () => {
      expect(new NumberValidator().lt(10).parse(9).success).toBe(true);
    });

    it("fails when value == exclusive max", () => {
      expect(new NumberValidator().lt(10).parse(10).success).toBe(false);
    });

    it("fails when value > exclusive max", () => {
      expect(new NumberValidator().lt(10).parse(11).success).toBe(false);
    });
  });

  describe("lte()", () => {
    it("passes when value < inclusive max", () => {
      expect(new NumberValidator().lte(10).parse(9).success).toBe(true);
    });

    it("passes when value == inclusive max", () => {
      expect(new NumberValidator().lte(10).parse(10).success).toBe(true);
    });

    it("fails when value > inclusive max", () => {
      expect(new NumberValidator().lte(10).parse(11).success).toBe(false);
    });
  });

  describe("gt()", () => {
    it("passes when value > exclusive min", () => {
      expect(new NumberValidator().gt(0).parse(1).success).toBe(true);
    });

    it("fails when value == exclusive min", () => {
      expect(new NumberValidator().gt(0).parse(0).success).toBe(false);
    });

    it("fails when value < exclusive min", () => {
      expect(new NumberValidator().gt(0).parse(-1).success).toBe(false);
    });
  });

  describe("gte()", () => {
    it("passes when value > inclusive min", () => {
      expect(new NumberValidator().gte(0).parse(1).success).toBe(true);
    });

    it("passes when value == inclusive min", () => {
      expect(new NumberValidator().gte(0).parse(0).success).toBe(true);
    });

    it("fails when value < inclusive min", () => {
      expect(new NumberValidator().gte(0).parse(-1).success).toBe(false);
    });
  });

  describe("eq()", () => {
    it("passes when value equals target", () => {
      expect(new NumberValidator().eq(42).parse(42).success).toBe(true);
    });

    it("fails when value does not equal target", () => {
      expect(new NumberValidator().eq(42).parse(43).success).toBe(false);
    });
  });

  describe("ne()", () => {
    it("passes when value does not equal target", () => {
      expect(new NumberValidator().ne(42).parse(43).success).toBe(true);
    });

    it("fails when value equals target", () => {
      expect(new NumberValidator().ne(42).parse(42).success).toBe(false);
    });
  });

  describe("oneOf()", () => {
    it("passes when value is in the set", () => {
      expect(new NumberValidator().oneOf([1, 2, 3]).parse(2).success).toBe(
        true,
      );
    });

    it("fails when value is not in the set", () => {
      expect(new NumberValidator().oneOf([1, 2, 3]).parse(4).success).toBe(
        false,
      );
    });
  });

  describe("notOneOf()", () => {
    it("passes when value is not in the set", () => {
      expect(new NumberValidator().notOneOf([1, 2, 3]).parse(4).success).toBe(
        true,
      );
    });

    it("fails when value is in the set", () => {
      expect(new NumberValidator().notOneOf([1, 2, 3]).parse(2).success).toBe(
        false,
      );
    });
  });

  describe("positive()", () => {
    it("passes for positive numbers", () => {
      expect(new NumberValidator().positive().parse(5).success).toBe(true);
    });

    it("fails for zero", () => {
      expect(new NumberValidator().positive().parse(0).success).toBe(false);
    });

    it("fails for negative numbers", () => {
      expect(new NumberValidator().positive().parse(-1).success).toBe(false);
    });
  });

  describe("negative()", () => {
    it("passes for negative numbers", () => {
      expect(new NumberValidator().negative().parse(-5).success).toBe(true);
    });

    it("fails for zero", () => {
      expect(new NumberValidator().negative().parse(0).success).toBe(false);
    });

    it("fails for positive numbers", () => {
      expect(new NumberValidator().negative().parse(1).success).toBe(false);
    });
  });

  describe("sign()", () => {
    it('sign("positive") same as positive()', () => {
      expect(new NumberValidator().sign("positive").parse(5).success).toBe(
        true,
      );
      expect(new NumberValidator().sign("positive").parse(-1).success).toBe(
        false,
      );
    });

    it('sign("negative") same as negative()', () => {
      expect(new NumberValidator().sign("negative").parse(-5).success).toBe(
        true,
      );
      expect(new NumberValidator().sign("negative").parse(1).success).toBe(
        false,
      );
    });
  });

  describe("int()", () => {
    it("passes for integers", () => {
      expect(new NumberValidator().int().parse(42).success).toBe(true);
    });

    it("fails for floats", () => {
      expect(new NumberValidator().int().parse(3.14).success).toBe(false);
    });

    it("fails for NaN", () => {
      expect(new NumberValidator().int().parse(NaN).success).toBe(false);
    });

    it("fails for Infinity", () => {
      expect(new NumberValidator().int().parse(Infinity).success).toBe(false);
    });
  });

  describe("float()", () => {
    it("passes for floats", () => {
      expect(new NumberValidator().float().parse(3.14).success).toBe(true);
    });

    it("fails for integers", () => {
      expect(new NumberValidator().float().parse(42).success).toBe(false);
    });

    it("fails for NaN", () => {
      expect(new NumberValidator().float().parse(NaN).success).toBe(false);
    });

    it("fails for Infinity", () => {
      expect(new NumberValidator().float().parse(Infinity).success).toBe(false);
    });
  });

  describe("kind()", () => {
    it('kind("integer") same as int()', () => {
      expect(new NumberValidator().kind("integer").parse(42).success).toBe(
        true,
      );
      expect(new NumberValidator().kind("integer").parse(3.14).success).toBe(
        false,
      );
    });

    it('kind("float") same as float()', () => {
      expect(new NumberValidator().kind("float").parse(3.14).success).toBe(
        true,
      );
      expect(new NumberValidator().kind("float").parse(42).success).toBe(false);
    });
  });

  describe("even()", () => {
    it("passes for even integers", () => {
      expect(new NumberValidator().even().parse(4).success).toBe(true);
    });

    it("passes for 0", () => {
      expect(new NumberValidator().even().parse(0).success).toBe(true);
    });

    it("fails for odd integers", () => {
      expect(new NumberValidator().even().parse(3).success).toBe(false);
    });

    it("fails for non-integers", () => {
      expect(new NumberValidator().even().parse(2.5).success).toBe(false);
    });
  });

  describe("odd()", () => {
    it("passes for odd integers", () => {
      expect(new NumberValidator().odd().parse(3).success).toBe(true);
    });

    it("fails for even integers", () => {
      expect(new NumberValidator().odd().parse(4).success).toBe(false);
    });

    it("fails for 0", () => {
      expect(new NumberValidator().odd().parse(0).success).toBe(false);
    });

    it("fails for non-integers", () => {
      expect(new NumberValidator().odd().parse(3.5).success).toBe(false);
    });
  });

  describe("parity()", () => {
    it('parity("even") same as even()', () => {
      expect(new NumberValidator().parity("even").parse(4).success).toBe(true);
      expect(new NumberValidator().parity("even").parse(3).success).toBe(false);
    });

    it('parity("odd") same as odd()', () => {
      expect(new NumberValidator().parity("odd").parse(3).success).toBe(true);
      expect(new NumberValidator().parity("odd").parse(4).success).toBe(false);
    });
  });

  describe("multipleOf()", () => {
    it("passes for multiples", () => {
      expect(new NumberValidator().multipleOf(3).parse(9).success).toBe(true);
      expect(new NumberValidator().multipleOf(5).parse(10).success).toBe(true);
    });

    it("fails for non-multiples", () => {
      expect(new NumberValidator().multipleOf(3).parse(10).success).toBe(false);
    });

    it("throws on multipleOf(0)", () => {
      expect(() => new NumberValidator().multipleOf(0)).toThrow();
    });

    it("throws on multipleOf(Infinity)", () => {
      expect(() => new NumberValidator().multipleOf(Infinity)).toThrow();
    });

    it("throws on multipleOf(-Infinity)", () => {
      expect(() => new NumberValidator().multipleOf(-Infinity)).toThrow();
    });

    it("throws on multipleOf(NaN)", () => {
      expect(() => new NumberValidator().multipleOf(NaN)).toThrow();
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("returns only the first issue when abortEarly is true", () => {
      const v = new NumberValidator().gt(100).lt(0); // impossible range
      const result = v.parse(50, { path: "", abortEarly: true });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("returns all issues when abortEarly is false", () => {
      const v = new NumberValidator().gt(100).lt(0); // impossible range
      const result = v.parse(50, { path: "", abortEarly: false });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(2);
      }
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    it("preserves round mode", () => {
      const v = new NumberValidator().round();
      const c = v.clone();
      expect(c.parse(1.6)).toEqual({ success: true, data: 2 });
    });

    it("preserves clamp", () => {
      const v = new NumberValidator().clamp(0, 10);
      const c = v.clone();
      expect(c.parse(15)).toEqual({ success: true, data: 10 });
    });

    it("preserves clampMin only", () => {
      const v = new NumberValidator().clampMin(5);
      const c = v.clone();
      expect(c.parse(2)).toEqual({ success: true, data: 5 });
    });

    it("preserves clampMax only", () => {
      const v = new NumberValidator().clampMax(10);
      const c = v.clone();
      expect(c.parse(15)).toEqual({ success: true, data: 10 });
    });

    it("preserves lt/lte/gt/gte", () => {
      const v = new NumberValidator().gt(0).lt(100);
      const c = v.clone();
      expect(c.parse(50).success).toBe(true);
      expect(c.parse(-1).success).toBe(false);
      expect(c.parse(100).success).toBe(false);
    });

    it("preserves lte/gte", () => {
      const v = new NumberValidator().gte(0).lte(100);
      const c = v.clone();
      expect(c.parse(0).success).toBe(true);
      expect(c.parse(100).success).toBe(true);
    });

    it("preserves eq", () => {
      const v = new NumberValidator().eq(42);
      const c = v.clone();
      expect(c.parse(42).success).toBe(true);
      expect(c.parse(43).success).toBe(false);
    });

    it("preserves ne", () => {
      const v = new NumberValidator().ne(42);
      const c = v.clone();
      expect(c.parse(43).success).toBe(true);
      expect(c.parse(42).success).toBe(false);
    });

    it("preserves oneOf", () => {
      const v = new NumberValidator().oneOf([1, 2, 3]);
      const c = v.clone();
      expect(c.parse(2).success).toBe(true);
      expect(c.parse(4).success).toBe(false);
    });

    it("preserves notOneOf", () => {
      const v = new NumberValidator().notOneOf([1, 2, 3]);
      const c = v.clone();
      expect(c.parse(4).success).toBe(true);
      expect(c.parse(2).success).toBe(false);
    });

    it("preserves sign", () => {
      const v = new NumberValidator().positive();
      const c = v.clone();
      expect(c.parse(5).success).toBe(true);
      expect(c.parse(-1).success).toBe(false);
    });

    it("preserves kind", () => {
      const v = new NumberValidator().int();
      const c = v.clone();
      expect(c.parse(42).success).toBe(true);
      expect(c.parse(3.14).success).toBe(false);
    });

    it("preserves parity", () => {
      const v = new NumberValidator().even();
      const c = v.clone();
      expect(c.parse(4).success).toBe(true);
      expect(c.parse(3).success).toBe(false);
    });

    it("preserves multipleOf", () => {
      const v = new NumberValidator().multipleOf(3);
      const c = v.clone();
      expect(c.parse(9).success).toBe(true);
      expect(c.parse(10).success).toBe(false);
    });

    it("preserves coerce", () => {
      const v = new NumberValidator().coerce();
      const c = v.clone();
      expect(c.parse("42")).toEqual({ success: true, data: 42 });
    });

    it("is independent from original", () => {
      const v = new NumberValidator();
      const c = v.clone();
      c.positive();
      expect(v.parse(-1).success).toBe(true);
      expect(c.parse(-1).success).toBe(false);
    });
  });

  // +-----------------------------------+
  // | Transform + check interaction     |
  // +-----------------------------------+
  describe("transforms run before checks", () => {
    it("round then check: round(1.5) = 2, gt(1) passes", () => {
      expect(new NumberValidator().round().gt(1).parse(1.5).success).toBe(true);
    });

    it("clamp then check: clamp(0,10) on 15 = 10, lte(10) passes", () => {
      expect(new NumberValidator().clamp(0, 10).lte(10).parse(15).success).toBe(
        true,
      );
    });
  });
});
