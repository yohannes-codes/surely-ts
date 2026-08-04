import { describe, expect, it } from "@jest/globals";
import { BooleanValidator } from "../src/schemas/boolean/validator.js";
import { NumberValidator } from "../src/schemas/number/validator.js";

describe("BaseValidator (via BooleanValidator)", () => {
  // +-------------------+
  // | Basic parse tests |
  // +-------------------+
  describe("parse", () => {
    it("returns success for a valid boolean", () => {
      const v = new BooleanValidator();
      const result = v.parse(true);
      expect(result).toEqual({ success: true, data: true });
    });

    it("returns failure for an invalid type", () => {
      const v = new BooleanValidator();
      const result = v.parse("hello");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_type_error");
      }
    });

    it("returns failure for undefined (missing required value)", () => {
      const v = new BooleanValidator();
      const result = v.parse(undefined);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("missing_required_value");
      }
    });

    it("uses custom path in parse options", () => {
      const v = new BooleanValidator();
      const result = v.parse(undefined, { path: "field", abortEarly: false });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("field");
      }
    });
  });

  // +----------+
  // | default  |
  // +----------+
  describe("default", () => {
    it("returns default value when input is undefined", () => {
      const v = new BooleanValidator().default(true);
      expect(v.parse(undefined)).toEqual({ success: true, data: true });
    });

    it("ignores default when input is provided", () => {
      const v = new BooleanValidator().default(true);
      expect(v.parse(false)).toEqual({ success: true, data: false });
    });
  });

  // +--------+
  // | coerce |
  // +--------+
  describe("coerce", () => {
    it("enables coercion on the validator", () => {
      const v = new BooleanValidator().coerce();
      expect(v.parse("true")).toEqual({ success: true, data: true });
    });

    it("without coerce, string inputs fail", () => {
      const v = new BooleanValidator();
      expect(v.parse("true").success).toBe(false);
    });
  });

  // +------+
  // | pre  |
  // +------+
  describe("pre", () => {
    it("transforms input before parsing", () => {
      const v = new BooleanValidator().pre((v: any) =>
        v === "yes" ? true : v,
      );
      expect(v.parse("yes")).toEqual({ success: true, data: true });
    });
  });

  // +--------+
  // | refine |
  // +--------+
  describe("refine", () => {
    it("runs refinement after parsing", () => {
      const v = new BooleanValidator().refine((val) => {
        if (val === false)
          return {
            success: false,
            issues: [
              {
                code: "custom",
                message: "Must be true",
                path: "",
                input: val,
              },
            ],
          };
        return { success: true, data: val };
      });
      expect(v.parse(true)).toEqual({ success: true, data: true });
      const fail = v.parse(false);
      expect(fail.success).toBe(false);
    });

    it("can transform the data", () => {
      const numV = new NumberValidator().refine((val) => ({
        success: true,
        data: val * 2,
      }));
      expect(numV.parse(5)).toEqual({ success: true, data: 10 });
    });
  });

  // +------+
  // | post |
  // +------+
  describe("post", () => {
    it("transforms output after parsing and refine", () => {
      const v = new BooleanValidator().post((val) => !val);
      expect(v.parse(true)).toEqual({ success: true, data: false });
    });
  });

  // +-------------------+
  // | Pipeline ordering |
  // +-------------------+
  describe("pipeline ordering: pre → _parse → refine → post", () => {
    it("executes in the correct order", () => {
      const order: string[] = [];
      const v = new NumberValidator()
        .pre((v: any) => {
          order.push("pre");
          return v;
        })
        .refine((v) => {
          order.push("refine");
          return { success: true as const, data: v };
        })
        .post((v) => {
          order.push("post");
          return v;
        });

      v.parse(42);
      expect(order).toEqual(["pre", "refine", "post"]);
    });
  });

  // +--------------+
  // | parseAnArray |
  // +--------------+
  describe("parseAnArray", () => {
    it("parses a valid array of values", () => {
      const v = new BooleanValidator();
      const result = v.parseAnArray([true, false, true]);
      expect(result).toEqual({ success: true, data: [true, false, true] });
    });

    it("returns failure for non-array input", () => {
      const v = new BooleanValidator();
      const result = v.parseAnArray("not an array" as any);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_type");
      }
    });

    it("collects issues from all invalid items", () => {
      const v = new BooleanValidator();
      const result = v.parseAnArray([true, "bad", false, 123]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(2);
        expect(result.issues[0].path).toBe("1");
        expect(result.issues[1].path).toBe("3");
      }
    });

    it("abortEarly stops on first outer failure", () => {
      const v = new BooleanValidator();
      const result = v.parseAnArray([true, "bad", false, 123], {
        path: "",
        abortEarly: true,
        perItemAbortEarly: false,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("perItemAbortEarly passes abortEarly to individual parse calls", () => {
      const v = new NumberValidator().gt(0).lt(10);
      // -5 fails both gt(0) check; with perItemAbortEarly=true, should get 1 issue per item
      const result = v.parseAnArray([-5, 100], {
        path: "",
        abortEarly: false,
        perItemAbortEarly: true,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        // Each item should only produce 1 issue (abortEarly per item)
        expect(result.issues.length).toBe(2);
      }
    });

    it("uses custom path for items", () => {
      const v = new BooleanValidator();
      const result = v.parseAnArray(["bad"], {
        path: "list",
        abortEarly: false,
        perItemAbortEarly: false,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("list.0");
      }
    });
  });

  // +---------------+
  // | parseARecord  |
  // +---------------+
  describe("parseARecord", () => {
    it("parses a valid record of values", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord({ a: true, b: false });
      expect(result).toEqual({ success: true, data: { a: true, b: false } });
    });

    it("returns failure for non-object input", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord("not an object" as any);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("invalid_type");
      }
    });

    it("returns failure for null input", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord(null as any);
      expect(result.success).toBe(false);
    });

    it("returns failure for array input", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord([] as any);
      expect(result.success).toBe(false);
    });

    it("returns failure for Date input", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord(new Date() as any);
      expect(result.success).toBe(false);
    });

    it("collects issues from all invalid values", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord({ a: true, b: "bad", c: 123 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(2);
        expect(result.issues[0].path).toBe("b");
        expect(result.issues[1].path).toBe("c");
      }
    });

    it("abortEarly stops on first failure", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord(
        { a: "bad", b: "bad2" },
        { path: "", abortEarly: true, perItemAbortEarly: false },
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("uses custom path for record keys", () => {
      const v = new BooleanValidator();
      const result = v.parseARecord(
        { x: "bad" },
        { path: "form", abortEarly: false, perItemAbortEarly: false },
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("form.x");
      }
    });
  });

  // +--------------------+
  // | OptionalValidator  |
  // +--------------------+
  describe("OptionalValidator", () => {
    it("returns success(undefined) for undefined input", () => {
      const v = new BooleanValidator().optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });

    it("returns default value for undefined when default is set", () => {
      const v = new BooleanValidator().default(true).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: true });
    });

    it("delegates valid input to inner validator", () => {
      const v = new BooleanValidator().optional();
      expect(v.parse(true)).toEqual({ success: true, data: true });
    });

    it("fails for invalid input type (not undefined)", () => {
      const v = new BooleanValidator().optional();
      expect(v.parse("bad").success).toBe(false);
    });

    it("null is not treated as undefined (fails if not nullable)", () => {
      const v = new BooleanValidator().optional();
      expect(v.parse(null).success).toBe(false);
    });

    it("throws on double-wrap optional()", () => {
      const v = new BooleanValidator().optional();
      expect(() => v.optional()).toThrow();
    });

    it("throws on nullable() after optional()", () => {
      const v = new BooleanValidator().optional();
      expect(() => v.nullable()).toThrow();
    });

    it("throws on optionalAndNullable() after optional()", () => {
      const v = new BooleanValidator().optional();
      expect(() => v.optionalAndNullable()).toThrow();
    });

    it("has layerType 'optional'", () => {
      const v = new BooleanValidator().optional();
      expect(v.layerType).toBe("optional");
    });

    it("clone() returns an independent copy", () => {
      const v = new BooleanValidator().default(true).optional();
      const cloned = v.clone();
      expect(cloned.parse(undefined)).toEqual({ success: true, data: true });
      expect(cloned).not.toBe(v);
    });

    it("coerce() delegates to inner validator", () => {
      const v = new BooleanValidator().optional();
      v.coerce();
      expect(v.parse("true")).toEqual({ success: true, data: true });
    });

    it("pre() delegates to inner validator", () => {
      const v = new BooleanValidator().optional();
      v.pre((x: any) => (x === "yes" ? true : x));
      expect(v.parse("yes")).toEqual({ success: true, data: true });
    });

    it("refine() delegates to inner validator", () => {
      const v = new BooleanValidator().optional();
      v.refine((val) => ({ success: true, data: val }));
      expect(v.parse(true)).toEqual({ success: true, data: true });
    });

    it("post() delegates to inner validator", () => {
      const v = new BooleanValidator().optional();
      v.post((val) => !val);
      expect(v.parse(true)).toEqual({ success: true, data: false });
    });

    it("defaultValue getter returns inner default", () => {
      const v = new BooleanValidator().default(false).optional();
      expect(v.defaultValue).toBe(false);
    });
  });

  // +--------------------+
  // | NullableValidator  |
  // +--------------------+
  describe("NullableValidator", () => {
    it("returns success(null) for null input", () => {
      const v = new BooleanValidator().nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });

    it("undefined is still required (fails)", () => {
      const v = new BooleanValidator().nullable();
      const result = v.parse(undefined);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("missing_required_value");
      }
    });

    it("delegates valid input to inner validator", () => {
      const v = new BooleanValidator().nullable();
      expect(v.parse(false)).toEqual({ success: true, data: false });
    });

    it("fails for invalid input type (not null)", () => {
      const v = new BooleanValidator().nullable();
      expect(v.parse("bad").success).toBe(false);
    });

    it("throws on optional() after nullable()", () => {
      const v = new BooleanValidator().nullable();
      expect(() => v.optional()).toThrow();
    });

    it("throws on double-wrap nullable()", () => {
      const v = new BooleanValidator().nullable();
      expect(() => v.nullable()).toThrow();
    });

    it("throws on optionalAndNullable() after nullable()", () => {
      const v = new BooleanValidator().nullable();
      expect(() => v.optionalAndNullable()).toThrow();
    });

    it("has layerType 'nullable'", () => {
      const v = new BooleanValidator().nullable();
      expect(v.layerType).toBe("nullable");
    });

    it("clone() returns an independent copy", () => {
      const v = new BooleanValidator().nullable();
      const cloned = v.clone();
      expect(cloned.parse(null)).toEqual({ success: true, data: null });
      expect(cloned).not.toBe(v);
    });

    it("coerce() delegates to inner validator", () => {
      const v = new BooleanValidator().nullable();
      v.coerce();
      expect(v.parse("true")).toEqual({ success: true, data: true });
    });

    it("pre() delegates to inner validator", () => {
      const v = new BooleanValidator().nullable();
      v.pre((x: any) => (x === "yes" ? true : x));
      expect(v.parse("yes")).toEqual({ success: true, data: true });
    });

    it("refine() delegates to inner validator", () => {
      const v = new BooleanValidator().nullable();
      v.refine((val) => ({ success: true, data: val }));
      expect(v.parse(true)).toEqual({ success: true, data: true });
    });

    it("post() delegates to inner validator", () => {
      const v = new BooleanValidator().nullable();
      v.post((val) => !val);
      expect(v.parse(true)).toEqual({ success: true, data: false });
    });

    it("default() delegates to inner validator", () => {
      const v = new BooleanValidator().nullable();
      v.default(true);
      expect(v.parse(undefined)).toEqual({ success: true, data: true });
    });

    it("defaultValue getter returns inner default", () => {
      const v = new BooleanValidator().nullable();
      v.default(true);
      expect(v.defaultValue).toBe(true);
    });
  });

  // +-------------------------------+
  // | OptionalAndNullableValidator  |
  // +-------------------------------+
  describe("OptionalAndNullableValidator", () => {
    it("returns success(null) for null input", () => {
      const v = new BooleanValidator().optionalAndNullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });

    it("returns success(undefined) for undefined input", () => {
      const v = new BooleanValidator().optionalAndNullable();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });

    it("returns default value for undefined when default is set", () => {
      const v = new BooleanValidator().default(false).optionalAndNullable();
      expect(v.parse(undefined)).toEqual({ success: true, data: false });
    });

    it("null still returns null even with default set", () => {
      const v = new BooleanValidator().default(false).optionalAndNullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });

    it("delegates valid input to inner validator", () => {
      const v = new BooleanValidator().optionalAndNullable();
      expect(v.parse(true)).toEqual({ success: true, data: true });
    });

    it("fails for invalid input type", () => {
      const v = new BooleanValidator().optionalAndNullable();
      expect(v.parse("bad").success).toBe(false);
    });

    it("throws on optional() after optionalAndNullable()", () => {
      const v = new BooleanValidator().optionalAndNullable();
      expect(() => v.optional()).toThrow();
    });

    it("has layerType 'optionalAndNullable'", () => {
      const v = new BooleanValidator().optionalAndNullable();
      expect(v.layerType).toBe("optionalAndNullable");
    });

    it("clone() returns an independent copy", () => {
      const v = new BooleanValidator().default(true).optionalAndNullable();
      const cloned = v.clone();
      expect(cloned.parse(undefined)).toEqual({ success: true, data: true });
      expect(cloned.parse(null)).toEqual({ success: true, data: null });
      expect(cloned).not.toBe(v);
    });

    it("coerce() delegates to inner validator", () => {
      const v = new BooleanValidator().optionalAndNullable();
      v.coerce();
      expect(v.parse("false")).toEqual({ success: true, data: false });
    });

    it("pre() delegates to inner validator", () => {
      const v = new BooleanValidator().optionalAndNullable();
      v.pre((x: any) => (x === "yes" ? true : x));
      expect(v.parse("yes")).toEqual({ success: true, data: true });
    });

    it("refine() delegates to inner validator", () => {
      const v = new BooleanValidator().optionalAndNullable();
      v.refine((val) => ({ success: true, data: val }));
      expect(v.parse(true)).toEqual({ success: true, data: true });
    });

    it("post() delegates to inner validator", () => {
      const v = new BooleanValidator().optionalAndNullable();
      v.post((val) => !val);
      expect(v.parse(true)).toEqual({ success: true, data: false });
    });

    it("defaultValue getter returns inner default", () => {
      const v = new BooleanValidator().default(true).optionalAndNullable();
      expect(v.defaultValue).toBe(true);
    });
  });

  // +------------+
  // | layerType  |
  // +------------+
  describe("layerType", () => {
    it("base validator has layerType 'base'", () => {
      const v = new BooleanValidator();
      expect(v.layerType).toBe("base");
    });
  });
});
