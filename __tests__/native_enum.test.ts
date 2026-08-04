import { describe, expect, it } from "@jest/globals";
import { NativeEnumValidator } from "../src/schemas/native_enum/validator.js";

describe("NativeEnumValidator", () => {
  // +----------------------------------+
  // | String enum (no reverse mapping) |
  // +----------------------------------+
  describe("string enum", () => {
    enum Color {
      Red = "red",
      Green = "green",
      Blue = "blue",
    }

    it("passes for valid string enum value", () => {
      const v = new NativeEnumValidator(Color);
      expect(v.parse("red")).toEqual({ success: true, data: "red" });
      expect(v.parse("green")).toEqual({ success: true, data: "green" });
      expect(v.parse("blue")).toEqual({ success: true, data: "blue" });
    });

    it("fails for invalid value", () => {
      const v = new NativeEnumValidator(Color);
      expect(v.parse("yellow").success).toBe(false);
    });

    it("fails for enum key (not value)", () => {
      const v = new NativeEnumValidator(Color);
      expect(v.parse("Red").success).toBe(false);
    });
  });

  // +-------------------------------------------+
  // | Numeric enum (reverse mapping filtered)   |
  // +-------------------------------------------+
  describe("numeric enum", () => {
    enum Status {
      Active = 0,
      Inactive = 1,
      Pending = 2,
    }

    it("passes for valid numeric enum value", () => {
      const v = new NativeEnumValidator(Status);
      expect(v.parse(0)).toEqual({ success: true, data: 0 });
      expect(v.parse(1)).toEqual({ success: true, data: 1 });
      expect(v.parse(2)).toEqual({ success: true, data: 2 });
    });

    it("fails for invalid number", () => {
      const v = new NativeEnumValidator(Status);
      expect(v.parse(3).success).toBe(false);
    });

    it("filters out numeric reverse-mapping keys", () => {
      const v = new NativeEnumValidator(Status);
      // TS numeric enums add reverse mappings: Status[0] = "Active"
      // The validator should NOT accept the string key names via reverse mapping
      expect(v.parse("Active").success).toBe(false);
    });
  });

  // +----------------------------------+
  // | Mixed enum (string + number)     |
  // +----------------------------------+
  describe("mixed enum", () => {
    enum Mixed {
      A = "alpha",
      B = 42,
    }

    it("passes for string value", () => {
      const v = new NativeEnumValidator(Mixed);
      expect(v.parse("alpha")).toEqual({ success: true, data: "alpha" });
    });

    it("passes for number value", () => {
      const v = new NativeEnumValidator(Mixed);
      expect(v.parse(42)).toEqual({ success: true, data: 42 });
    });

    it("fails for invalid value", () => {
      const v = new NativeEnumValidator(Mixed);
      expect(v.parse("beta").success).toBe(false);
      expect(v.parse(100).success).toBe(false);
    });
  });

  // +------------------+
  // | Constructor edge |
  // +------------------+
  describe("empty enum throws", () => {
    it("throws when constructed with empty object", () => {
      expect(() => new NativeEnumValidator({} as any)).toThrow(
        "Enum must have at least one element.",
      );
    });
  });

  // +---------+
  // | default |
  // +---------+
  describe("default", () => {
    enum Color {
      Red = "red",
      Green = "green",
    }

    it("returns default for undefined", () => {
      const v = new NativeEnumValidator(Color).default("red" as any);
      expect(v.parse(undefined)).toEqual({ success: true, data: "red" });
    });
  });

  // +----------+
  // | optional |
  // +----------+
  describe("optional", () => {
    enum Color {
      Red = "red",
    }

    it("returns undefined for undefined input", () => {
      const v = new NativeEnumValidator(Color).optional();
      expect(v.parse(undefined)).toEqual({ success: true, data: undefined });
    });
  });

  // +----------+
  // | nullable |
  // +----------+
  describe("nullable", () => {
    enum Color {
      Red = "red",
    }

    it("returns null for null input", () => {
      const v = new NativeEnumValidator(Color).nullable();
      expect(v.parse(null)).toEqual({ success: true, data: null });
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    enum Direction {
      Up = "UP",
      Down = "DOWN",
    }

    it("creates a working clone", () => {
      const v = new NativeEnumValidator(Direction);
      const c = v.clone();
      expect(c.parse("UP")).toEqual({ success: true, data: "UP" });
      expect(c.parse("LEFT").success).toBe(false);
      expect(c).not.toBe(v);
    });

    it("preserves default", () => {
      const v = new NativeEnumValidator(Direction).default("UP" as any);
      const c = v.clone();
      expect(c.parse(undefined)).toEqual({ success: true, data: "UP" });
    });
  });
});
