import { describe, expect, it } from "@jest/globals";
import { ObjectValidator } from "../src/schemas/object/validator.js";
import { StringValidator } from "../src/schemas/string/validator.js";
import { NumberValidator } from "../src/schemas/number/validator.js";
import { BooleanValidator } from "../src/schemas/boolean/validator.js";

describe("ObjectValidator", () => {
  // +-------------------+
  // | Basic validation  |
  // +-------------------+
  describe("basic validation", () => {
    it("accepts valid object", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      });
      expect(v.parse({ name: "Alice", age: 30 })).toEqual({
        success: true,
        data: { name: "Alice", age: 30 },
      });
    });

    it("rejects non-object values", () => {
      const v = new ObjectValidator({ name: new StringValidator() });
      expect(v.parse("hello").success).toBe(false);
      expect(v.parse(42).success).toBe(false);
      expect(v.parse(null).success).toBe(false);
      expect(v.parse(undefined).success).toBe(false);
      expect(v.parse([]).success).toBe(false);
    });

    it("rejects when required field is missing", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      });
      const result = v.parse({ name: "Alice" });
      expect(result.success).toBe(false);
    });

    it("validates field types", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      });
      const result = v.parse({ name: "Alice", age: "thirty" });
      expect(result.success).toBe(false);
    });

    it("includes field path in issues", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      });
      const result = v.parse({ name: "Alice", age: "bad" });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("age");
      }
    });

    it("includes base path with field", () => {
      const v = new ObjectValidator({ age: new NumberValidator() });
      const result = v.parse(
        { age: "bad" },
        { path: "user", abortEarly: false },
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("user.age");
      }
    });

    it("accepts empty shape", () => {
      const v = new ObjectValidator({});
      expect(v.parse({})).toEqual({ success: true, data: {} });
    });
  });

  // +----------------------------+
  // | schemaKeys                 |
  // +----------------------------+
  describe("schemaKeys", () => {
    it("returns keys of the schema", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      });
      expect(v.schemaKeys).toEqual(expect.arrayContaining(["name", "age"]));
      expect(v.schemaKeys).toHaveLength(2);
    });
  });

  // +----------------------------+
  // | unknownKeys                |
  // +----------------------------+
  describe("unknownKeys()", () => {
    it("strips unknown keys by default", () => {
      const v = new ObjectValidator({ name: new StringValidator() });
      const result = v.parse({ name: "Alice", extra: true });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({ name: "Alice" });
        expect((result.data as any).extra).toBeUndefined();
      }
    });

    it("strip() explicitly strips unknown keys", () => {
      const v = new ObjectValidator({ name: new StringValidator() }).strip();
      const result = v.parse({ name: "Alice", extra: true });
      expect(result.success).toBe(true);
      if (result.success) {
        expect((result.data as any).extra).toBeUndefined();
      }
    });

    it("fail mode rejects unknown keys", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).unknownKeys("fail");
      const result = v.parse({ name: "Alice", extra: true });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].code).toBe("unrecognized_keys");
        expect(result.issues[0].message).toContain("extra");
      }
    });

    it("fail mode lists all unknown keys", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).unknownKeys("fail");
      const result = v.parse({ name: "Alice", foo: 1, bar: 2 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].message).toContain("foo");
        expect(result.issues[0].message).toContain("bar");
      }
    });
  });

  // +---------+
  // | partial |
  // +---------+
  describe("partial()", () => {
    it("makes all fields optional", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      }).partial();
      expect(v.parse({})).toEqual({ success: true, data: {} });
    });

    it("still validates types of provided fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      }).partial();
      const result = v.parse({ age: "bad" });
      expect(result.success).toBe(false);
    });

    it("accepts partial data", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      }).partial();
      expect(v.parse({ name: "Alice" }).success).toBe(true);
    });

    it("already-optional field stays optional", () => {
      const v = new ObjectValidator({
        name: new StringValidator().optional(),
      }).partial();
      expect(v.parse({}).success).toBe(true);
    });

    it("nullable field becomes optionalAndNullable", () => {
      const v = new ObjectValidator({
        name: new StringValidator().nullable(),
      }).partial();
      expect(v.parse({}).success).toBe(true);
      expect(v.parse({ name: null }).success).toBe(true);
    });
  });

  // +----------+
  // | required |
  // +----------+
  describe("required()", () => {
    it("makes optional fields required", () => {
      const v = new ObjectValidator({
        name: new StringValidator().optional(),
        age: new NumberValidator().optional(),
      }).required();
      const result = v.parse({});
      expect(result.success).toBe(false);
    });

    it("required field stays required", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).required();
      const result = v.parse({});
      expect(result.success).toBe(false);
    });

    it("accepts when all fields provided", () => {
      const v = new ObjectValidator({
        name: new StringValidator().optional(),
        age: new NumberValidator().optional(),
      }).required();
      expect(v.parse({ name: "Alice", age: 30 }).success).toBe(true);
    });
  });

  // +------+
  // | pick |
  // +------+
  describe("pick()", () => {
    it("keeps only specified keys", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
        active: new BooleanValidator(),
      }).pick(["name", "age"] as const);
      expect(v.schemaKeys).toEqual(expect.arrayContaining(["name", "age"]));
      expect(v.schemaKeys).not.toContain("active");
    });

    it("validates picked fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
        active: new BooleanValidator(),
      }).pick(["name"] as const);
      expect(v.parse({ name: "Alice" }).success).toBe(true);
    });

    it("does not require omitted fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      }).pick(["name"] as const);
      expect(v.parse({ name: "Alice" }).success).toBe(true);
    });
  });

  // +------+
  // | omit |
  // +------+
  describe("omit()", () => {
    it("removes specified keys", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
        active: new BooleanValidator(),
      }).omit(["active"] as const);
      expect(v.schemaKeys).toEqual(expect.arrayContaining(["name", "age"]));
      expect(v.schemaKeys).not.toContain("active");
    });

    it("does not require omitted fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      }).omit(["age"] as const);
      expect(v.parse({ name: "Alice" }).success).toBe(true);
    });
  });

  // +--------+
  // | extend |
  // +--------+
  describe("extend()", () => {
    it("adds new fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).extend({ age: new NumberValidator() });
      expect(v.schemaKeys).toEqual(expect.arrayContaining(["name", "age"]));
    });

    it("validates extended fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).extend({ age: new NumberValidator() });
      expect(v.parse({ name: "Alice", age: 30 }).success).toBe(true);
      expect(v.parse({ name: "Alice" }).success).toBe(false);
    });

    it("overrides existing fields", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).extend({ name: new NumberValidator() });
      // After extending, 'name' should be a number
      expect(v.parse({ name: 42 }).success).toBe(true);
      expect(v.parse({ name: "Alice" }).success).toBe(false);
    });
  });

  // +-------+
  // | merge |
  // +-------+
  describe("merge()", () => {
    it("merges shapes from two validators", () => {
      const v1 = new ObjectValidator({ name: new StringValidator() });
      const v2 = new ObjectValidator({ age: new NumberValidator() });
      const merged = v1.merge(v2);
      expect(merged.schemaKeys).toEqual(
        expect.arrayContaining(["name", "age"]),
      );
      expect(merged.parse({ name: "Alice", age: 30 }).success).toBe(true);
    });

    it("right side overrides left for overlapping keys", () => {
      const v1 = new ObjectValidator({ x: new StringValidator() });
      const v2 = new ObjectValidator({ x: new NumberValidator() });
      const merged = v1.merge(v2);
      expect(merged.parse({ x: 42 }).success).toBe(true);
      expect(merged.parse({ x: "hello" }).success).toBe(false);
    });

    it("adopts right side unknownKeys mode", () => {
      const v1 = new ObjectValidator({ a: new StringValidator() }).unknownKeys(
        "fail",
      );
      const v2 = new ObjectValidator({ b: new NumberValidator() }).strip();
      const merged = v1.merge(v2);
      // The merge should use v2's unknownKeys mode (strip)
      expect(merged.parse({ a: "hello", b: 1, extra: true }).success).toBe(
        true,
      );
    });
  });

  // +-------------------+
  // | Nested objects    |
  // +-------------------+
  describe("nested objects", () => {
    it("validates nested object structures", () => {
      const v = new ObjectValidator({
        user: new ObjectValidator({
          name: new StringValidator(),
          age: new NumberValidator(),
        }),
      });
      expect(v.parse({ user: { name: "Alice", age: 30 } }).success).toBe(true);
    });

    it("includes nested path in issues", () => {
      const v = new ObjectValidator({
        user: new ObjectValidator({
          name: new StringValidator(),
          age: new NumberValidator(),
        }),
      });
      const result = v.parse({ user: { name: "Alice", age: "bad" } });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues[0].path).toBe("user.age");
      }
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("stops on first field failure", () => {
      const v = new ObjectValidator({
        a: new NumberValidator(),
        b: new NumberValidator(),
        c: new NumberValidator(),
      });
      const result = v.parse(
        { a: "x", b: "y", c: "z" },
        { path: "", abortEarly: true },
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("stops on unrecognized keys when abortEarly", () => {
      const v = new ObjectValidator({ a: new StringValidator() }).unknownKeys(
        "fail",
      );
      const result = v.parse(
        { a: "ok", x: 1, y: 2 },
        { path: "", abortEarly: true },
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
        expect(result.issues[0].code).toBe("unrecognized_keys");
      }
    });

    it("collects multiple issues when abortEarly is false", () => {
      const v = new ObjectValidator({
        a: new NumberValidator(),
        b: new NumberValidator(),
      });
      const result = v.parse(
        { a: "x", b: "y" },
        { path: "", abortEarly: false },
      );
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
    it("creates a working clone", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
        age: new NumberValidator(),
      });
      const c = v.clone();
      expect(c.parse({ name: "Alice", age: 30 }).success).toBe(true);
      expect(c).not.toBe(v);
    });

    it("preserves unknownKeys mode", () => {
      const v = new ObjectValidator({ a: new StringValidator() }).unknownKeys(
        "fail",
      );
      const c = v.clone();
      expect(c.parse({ a: "ok", b: 1 }).success).toBe(false);
    });

    it("clone is independent", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      });
      const c = v.clone();
      c.unknownKeys("fail");
      // Original should still strip
      expect(v.parse({ name: "Alice", extra: 1 }).success).toBe(true);
      expect(c.parse({ name: "Alice", extra: 1 }).success).toBe(false);
    });
  });

  // +----------+
  // | optional |
  // +----------+
  describe("optional / nullable", () => {
    it("optional returns undefined for undefined", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });

    it("nullable returns null for null", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });
  });

  // +---------+
  // | default |
  // +---------+
  describe("default()", () => {
    it("returns default for undefined", () => {
      const v = new ObjectValidator({
        name: new StringValidator(),
      }).default({ name: "Bob" } as any);
      expect(v.parse(undefined)).toEqual({
        success: true,
        data: { name: "Bob" },
      });
    });
  });

  // +-------------------------------------------+
  // | preserves unknownKeys through transforms  |
  // +-------------------------------------------+
  describe("unknownKeys through transforms", () => {
    it("partial() preserves unknownKeys", () => {
      const v = new ObjectValidator({ a: new StringValidator() })
        .unknownKeys("fail")
        .partial();
      expect(v.parse({ extra: 1 }).success).toBe(false);
    });

    it("required() preserves unknownKeys", () => {
      const v = new ObjectValidator({
        a: new StringValidator().optional(),
      })
        .unknownKeys("fail")
        .required();
      expect(v.parse({ a: "ok", extra: 1 }).success).toBe(false);
    });

    it("pick() preserves unknownKeys", () => {
      const v = new ObjectValidator({
        a: new StringValidator(),
        b: new NumberValidator(),
      })
        .unknownKeys("fail")
        .pick(["a"] as const);
      expect(v.parse({ a: "ok", extra: 1 }).success).toBe(false);
    });

    it("omit() preserves unknownKeys", () => {
      const v = new ObjectValidator({
        a: new StringValidator(),
        b: new NumberValidator(),
      })
        .unknownKeys("fail")
        .omit(["b"] as const);
      expect(v.parse({ a: "ok", extra: 1 }).success).toBe(false);
    });

    it("extend() preserves unknownKeys", () => {
      const v = new ObjectValidator({ a: new StringValidator() })
        .unknownKeys("fail")
        .extend({ b: new NumberValidator() });
      expect(v.parse({ a: "ok", b: 1, extra: true }).success).toBe(false);
    });
  });
});
