import { describe, expect, it } from "@jest/globals";
import { utils } from "../src/utils/utils.js";

describe("utils", () => {
  // +-----------+
  // | isObject  |
  // +-----------+
  describe("isObject", () => {
    it("returns true for plain objects", () => {
      expect(utils.isObject({})).toBe(true);
      expect(utils.isObject({ a: 1 })).toBe(true);
    });

    it("returns false for null", () => {
      expect(utils.isObject(null)).toBe(false);
    });

    it("returns false for arrays", () => {
      expect(utils.isObject([])).toBe(false);
      expect(utils.isObject([1, 2])).toBe(false);
    });

    it("returns false for Date instances", () => {
      expect(utils.isObject(new Date())).toBe(false);
    });

    it("returns false for primitives", () => {
      expect(utils.isObject(42)).toBe(false);
      expect(utils.isObject("hello")).toBe(false);
      expect(utils.isObject(true)).toBe(false);
      expect(utils.isObject(undefined)).toBe(false);
    });
  });

  // +----------+
  // | success  |
  // +----------+
  describe("success", () => {
    it("returns a success result with data", () => {
      const result = utils.success(42);
      expect(result).toEqual({ success: true, data: 42 });
    });

    it("works with any data type", () => {
      expect(utils.success("hello")).toEqual({ success: true, data: "hello" });
      expect(utils.success(null)).toEqual({ success: true, data: null });
      expect(utils.success(undefined)).toEqual({
        success: true,
        data: undefined,
      });
    });
  });

  // +----------+
  // | failure  |
  // +----------+
  describe("failure", () => {
    it("returns a failure result with issues", () => {
      const issues = [{ code: "test", message: "fail", path: "", input: null }];
      const result = utils.failure(issues);
      expect(result).toEqual({ success: false, issues });
    });

    it("works with empty issues array", () => {
      expect(utils.failure([])).toEqual({ success: false, issues: [] });
    });
  });

  // +--------------+
  // | getDataType  |
  // +--------------+
  describe("getDataType", () => {
    it('returns "null" for null', () => {
      expect(utils.getDataType(null)).toBe("null");
    });

    it('returns "array" for arrays', () => {
      expect(utils.getDataType([])).toBe("array");
      expect(utils.getDataType([1, 2, 3])).toBe("array");
    });

    it('returns "date" for Date instances', () => {
      expect(utils.getDataType(new Date())).toBe("date");
    });

    it("returns typeof for other values", () => {
      expect(utils.getDataType(42)).toBe("number");
      expect(utils.getDataType("hello")).toBe("string");
      expect(utils.getDataType(true)).toBe("boolean");
      expect(utils.getDataType(undefined)).toBe("undefined");
      expect(utils.getDataType({})).toBe("object");
    });
  });

  // +-----------+
  // | makePath  |
  // +-----------+
  describe("makePath", () => {
    it("returns key when prefix is empty", () => {
      expect(utils.makePath("", "name")).toBe("name");
    });

    it("joins prefix and key with a dot", () => {
      expect(utils.makePath("user", "name")).toBe("user.name");
    });

    it("handles nested paths", () => {
      expect(utils.makePath("user.address", "city")).toBe("user.address.city");
    });
  });
});
