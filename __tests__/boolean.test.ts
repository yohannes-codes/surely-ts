import { describe, expect, it } from "@jest/globals";
import { BooleanValidator } from "../src/schemas/boolean/validator.js";

describe("BooleanValidator", () => {
  // +-----------+
  // | Normalize |
  // +-----------+
  describe("normalize (strict)", () => {
    it("accepts true", () => {
      expect(new BooleanValidator().parse(true)).toEqual({
        success: true,
        data: true,
      });
    });

    it("accepts false", () => {
      expect(new BooleanValidator().parse(false)).toEqual({
        success: true,
        data: false,
      });
    });

    it("rejects a string", () => {
      expect(new BooleanValidator().parse("true").success).toBe(false);
    });

    it("rejects a number", () => {
      expect(new BooleanValidator().parse(1).success).toBe(false);
    });

    it("rejects an object", () => {
      expect(new BooleanValidator().parse({}).success).toBe(false);
    });

    it("rejects null", () => {
      expect(new BooleanValidator().parse(null).success).toBe(false);
    });
  });

  describe("normalize (coerce)", () => {
    const v = () => new BooleanValidator().coerce();

    it('coerces "true" to true', () => {
      expect(v().parse("true")).toEqual({ success: true, data: true });
    });

    it('coerces "TRUE" (case-insensitive) to true', () => {
      expect(v().parse("TRUE")).toEqual({ success: true, data: true });
    });

    it('coerces "True" to true', () => {
      expect(v().parse("True")).toEqual({ success: true, data: true });
    });

    it('coerces "false" to false', () => {
      expect(v().parse("false")).toEqual({ success: true, data: false });
    });

    it('coerces "FALSE" to false', () => {
      expect(v().parse("FALSE")).toEqual({ success: true, data: false });
    });

    it("coerces 1 to true", () => {
      expect(v().parse(1)).toEqual({ success: true, data: true });
    });

    it("coerces 0 to false", () => {
      expect(v().parse(0)).toEqual({ success: true, data: false });
    });

    it('rejects "abc" even with coerce', () => {
      expect(v().parse("abc").success).toBe(false);
    });

    it("rejects 2 even with coerce", () => {
      expect(v().parse(2).success).toBe(false);
    });

    it("rejects -1 even with coerce", () => {
      expect(v().parse(-1).success).toBe(false);
    });

    it("rejects object even with coerce", () => {
      expect(v().parse({}).success).toBe(false);
    });
  });

  // +------------+
  // | Transforms |
  // +------------+
  describe("toggle()", () => {
    it("toggles true to false", () => {
      expect(new BooleanValidator().toggle().parse(true)).toEqual({
        success: true,
        data: false,
      });
    });

    it("toggles false to true", () => {
      expect(new BooleanValidator().toggle().parse(false)).toEqual({
        success: true,
        data: true,
      });
    });
  });

  // +--------+
  // | Checks |
  // +--------+
  describe("true()", () => {
    it("passes for true", () => {
      expect(new BooleanValidator().true().parse(true).success).toBe(true);
    });

    it("fails for false", () => {
      const result = new BooleanValidator().true().parse(false);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_boolean_value");
      }
    });
  });

  describe("false()", () => {
    it("passes for false", () => {
      expect(new BooleanValidator().false().parse(false).success).toBe(true);
    });

    it("fails for true", () => {
      const result = new BooleanValidator().false().parse(true);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_boolean_value");
      }
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("returns only first issue when abortEarly set at check level", () => {
      const v = new BooleanValidator().true();
      const result = v.parse(false, { path: "", abortEarly: true });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });
  });

  // +----------------------------+
  // | toggle + check interaction |
  // +----------------------------+
  describe("toggle + check interaction", () => {
    it("toggle runs before checks: toggle().true() passes false input", () => {
      const v = new BooleanValidator().toggle().true();
      // false → toggle → true, then check true() passes
      expect(v.parse(false)).toEqual({ success: true, data: true });
    });

    it("toggle().true() fails true input (becomes false)", () => {
      const v = new BooleanValidator().toggle().true();
      // true → toggle → false, then check true() fails
      expect(v.parse(true).success).toBe(false);
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    it("preserves toggle", () => {
      const v = new BooleanValidator().toggle();
      const cloned = v.clone();
      expect(cloned.parse(true)).toEqual({ success: true, data: false });
    });

    it("preserves true() check", () => {
      const v = new BooleanValidator().true();
      const cloned = v.clone();
      expect(cloned.parse(true).success).toBe(true);
      expect(cloned.parse(false).success).toBe(false);
    });

    it("preserves false() check", () => {
      const v = new BooleanValidator().false();
      const cloned = v.clone();
      expect(cloned.parse(false).success).toBe(true);
      expect(cloned.parse(true).success).toBe(false);
    });

    it("preserves coerce", () => {
      const v = new BooleanValidator().coerce();
      const cloned = v.clone();
      expect(cloned.parse("true")).toEqual({ success: true, data: true });
    });

    it("preserves default", () => {
      const v = new BooleanValidator().default(true);
      const cloned = v.clone();
      expect(cloned.parse(undefined)).toEqual({ success: true, data: true });
    });

    it("is independent from original", () => {
      const v = new BooleanValidator();
      const cloned = v.clone();
      cloned.toggle();
      // Original should not be toggled
      expect(v.parse(true)).toEqual({ success: true, data: true });
      expect(cloned.parse(true)).toEqual({ success: true, data: false });
    });
  });
});
