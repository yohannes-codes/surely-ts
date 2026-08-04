import { describe, expect, it } from "@jest/globals";
import { StringValidator } from "../src/schemas/string/validator.js";

describe("StringValidator", () => {
  // +-----------+
  // | Normalize |
  // +-----------+
  describe("normalize (strict)", () => {
    it("accepts strings", () => {
      expect(new StringValidator().parse("hello")).toEqual({
        success: true,
        data: "hello",
      });
    });

    it("accepts empty string", () => {
      expect(new StringValidator().parse("")).toEqual({
        success: true,
        data: "",
      });
    });

    it("rejects numbers", () => {
      expect(new StringValidator().parse(42).success).toBe(false);
    });

    it("rejects booleans", () => {
      expect(new StringValidator().parse(true).success).toBe(false);
    });

    it("rejects null", () => {
      expect(new StringValidator().parse(null).success).toBe(false);
    });

    it("rejects objects", () => {
      expect(new StringValidator().parse({}).success).toBe(false);
    });
  });

  describe("normalize (coerce)", () => {
    const v = () => new StringValidator().coerce();

    it("coerces number to string", () => {
      expect(v().parse(42)).toEqual({ success: true, data: "42" });
    });

    it("coerces negative number", () => {
      expect(v().parse(-3.14)).toEqual({ success: true, data: "-3.14" });
    });

    it("coerces bigint to string", () => {
      expect(v().parse(BigInt(123))).toEqual({ success: true, data: "123" });
    });

    it("coerces Number object to string", () => {
      expect(v().parse(new Number(42))).toEqual({ success: true, data: "42" });
    });

    it("coerces true to 'true'", () => {
      expect(v().parse(true)).toEqual({ success: true, data: "true" });
    });

    it("coerces false to 'false'", () => {
      expect(v().parse(false)).toEqual({ success: true, data: "false" });
    });

    it("coerces Boolean object to string", () => {
      expect(v().parse(new Boolean(true))).toEqual({
        success: true,
        data: "true",
      });
      expect(v().parse(new Boolean(false))).toEqual({
        success: true,
        data: "false",
      });
    });

    it("coerces valid Date to ISO string", () => {
      const d = new Date("2024-01-15T12:00:00.000Z");
      expect(v().parse(d)).toEqual({ success: true, data: d.toISOString() });
    });

    it("rejects invalid Date even with coerce", () => {
      expect(v().parse(new Date("invalid")).success).toBe(false);
    });

    it("rejects null even with coerce", () => {
      expect(v().parse(null).success).toBe(false);
    });

    it("rejects undefined even with coerce (missing_required_value)", () => {
      expect(v().parse(undefined).success).toBe(false);
    });

    it("rejects objects even with coerce", () => {
      expect(v().parse({}).success).toBe(false);
    });

    it("rejects arrays even with coerce", () => {
      expect(v().parse([]).success).toBe(false);
    });
  });

  // +------------+
  // | Transforms |
  // +------------+
  describe("trim()", () => {
    it("trims whitespace", () => {
      expect(new StringValidator().trim().parse("  hello  ")).toEqual({
        success: true,
        data: "hello",
      });
    });

    it("no-op on already trimmed string", () => {
      expect(new StringValidator().trim().parse("hello")).toEqual({
        success: true,
        data: "hello",
      });
    });
  });

  describe("toUpperCase()", () => {
    it("converts to uppercase", () => {
      expect(new StringValidator().toUpperCase().parse("hello")).toEqual({
        success: true,
        data: "HELLO",
      });
    });
  });

  describe("toLowerCase()", () => {
    it("converts to lowercase", () => {
      expect(new StringValidator().toLowerCase().parse("HELLO")).toEqual({
        success: true,
        data: "hello",
      });
    });
  });

  describe("casingMode()", () => {
    it('"upper" same as toUpperCase', () => {
      expect(new StringValidator().casingMode("upper").parse("hello")).toEqual({
        success: true,
        data: "HELLO",
      });
    });

    it('"lower" same as toLowerCase', () => {
      expect(new StringValidator().casingMode("lower").parse("HELLO")).toEqual({
        success: true,
        data: "hello",
      });
    });
  });

  describe("prefix()", () => {
    it("adds prefix", () => {
      expect(new StringValidator().prefix("Mr. ").parse("Smith")).toEqual({
        success: true,
        data: "Mr. Smith",
      });
    });
  });

  describe("suffix()", () => {
    it("adds suffix", () => {
      expect(new StringValidator().suffix("!").parse("hello")).toEqual({
        success: true,
        data: "hello!",
      });
    });
  });

  describe("replace()", () => {
    it("replaces a substring", () => {
      expect(
        new StringValidator()
          .replace("world", "TypeScript")
          .parse("hello world"),
      ).toEqual({
        success: true,
        data: "hello TypeScript",
      });
    });

    it("replaces using a regex", () => {
      expect(
        new StringValidator().replace(/\d+/, "NUM").parse("abc123def"),
      ).toEqual({
        success: true,
        data: "abcNUMdef",
      });
    });

    it("chains multiple replacements", () => {
      const v = new StringValidator().replace("a", "x").replace("b", "y");
      expect(v.parse("abc")).toEqual({ success: true, data: "xyc" });
    });
  });

  // +--------+
  // | Checks |
  // +--------+
  describe("minLength()", () => {
    it("passes when length >= min", () => {
      expect(new StringValidator().minLength(3).parse("abc").success).toBe(
        true,
      );
    });

    it("fails when length < min", () => {
      expect(new StringValidator().minLength(3).parse("ab").success).toBe(
        false,
      );
    });
  });

  describe("maxLength()", () => {
    it("passes when length <= max", () => {
      expect(new StringValidator().maxLength(3).parse("abc").success).toBe(
        true,
      );
    });

    it("fails when length > max", () => {
      expect(new StringValidator().maxLength(3).parse("abcd").success).toBe(
        false,
      );
    });
  });

  describe("length()", () => {
    it("passes when length == exact", () => {
      expect(new StringValidator().length(3).parse("abc").success).toBe(true);
    });

    it("fails when length != exact", () => {
      expect(new StringValidator().length(3).parse("abcd").success).toBe(false);
      expect(new StringValidator().length(3).parse("ab").success).toBe(false);
    });
  });

  describe("enum()", () => {
    it("passes when value is in enum", () => {
      expect(
        new StringValidator().enum(["a", "b", "c"]).parse("b").success,
      ).toBe(true);
    });

    it("fails when value is not in enum", () => {
      expect(
        new StringValidator().enum(["a", "b", "c"]).parse("d").success,
      ).toBe(false);
    });
  });

  describe("regex()", () => {
    it("passes when value matches pattern", () => {
      expect(new StringValidator().regex(/^\d+$/).parse("123").success).toBe(
        true,
      );
    });

    it("fails when value does not match pattern", () => {
      expect(new StringValidator().regex(/^\d+$/).parse("abc").success).toBe(
        false,
      );
    });
  });

  describe("contains()", () => {
    it("passes when value contains substring", () => {
      expect(
        new StringValidator().contains("world").parse("hello world").success,
      ).toBe(true);
    });

    it("fails when value does not contain substring", () => {
      expect(new StringValidator().contains("xyz").parse("hello").success).toBe(
        false,
      );
    });
  });

  describe("startsWith()", () => {
    it("passes when value starts with prefix", () => {
      expect(
        new StringValidator().startsWith("http").parse("https://example.com")
          .success,
      ).toBe(true);
    });

    it("fails when value does not start with prefix", () => {
      expect(
        new StringValidator().startsWith("http").parse("ftp://example.com")
          .success,
      ).toBe(false);
    });
  });

  describe("endsWith()", () => {
    it("passes when value ends with suffix", () => {
      expect(
        new StringValidator().endsWith(".ts").parse("index.ts").success,
      ).toBe(true);
    });

    it("fails when value does not end with suffix", () => {
      expect(
        new StringValidator().endsWith(".ts").parse("index.js").success,
      ).toBe(false);
    });
  });

  // +----------+
  // | format() |
  // +----------+
  describe("format()", () => {
    describe("email", () => {
      it("passes valid email", () => {
        expect(
          new StringValidator().format("email").parse("user@example.com")
            .success,
        ).toBe(true);
      });
      it("fails invalid email", () => {
        expect(
          new StringValidator().format("email").parse("not-an-email").success,
        ).toBe(false);
      });
    });

    describe("url", () => {
      it("passes valid url", () => {
        expect(
          new StringValidator().format("url").parse("https://example.com")
            .success,
        ).toBe(true);
      });
      it("fails invalid url", () => {
        expect(
          new StringValidator().format("url").parse("not a url").success,
        ).toBe(false);
      });
    });

    describe("uuid", () => {
      it("passes valid uuid", () => {
        expect(
          new StringValidator()
            .format("uuid")
            .parse("550e8400-e29b-41d4-a716-446655440000").success,
        ).toBe(true);
      });
      it("fails invalid uuid", () => {
        expect(
          new StringValidator().format("uuid").parse("not-a-uuid").success,
        ).toBe(false);
      });
    });

    describe("ip", () => {
      it("passes valid IPv4", () => {
        expect(
          new StringValidator().format("ip").parse("192.168.1.1").success,
        ).toBe(true);
      });
      it("passes edge IPv4 (255.255.255.255)", () => {
        expect(
          new StringValidator().format("ip").parse("255.255.255.255").success,
        ).toBe(true);
      });
      it("passes edge IPv4 (0.0.0.0)", () => {
        expect(
          new StringValidator().format("ip").parse("0.0.0.0").success,
        ).toBe(true);
      });
      it("fails invalid IPv4", () => {
        expect(
          new StringValidator().format("ip").parse("999.999.999.999").success,
        ).toBe(false);
      });
    });

    describe("mac", () => {
      it("passes valid MAC with colons", () => {
        expect(
          new StringValidator().format("mac").parse("00:1A:2B:3C:4D:5E")
            .success,
        ).toBe(true);
      });
      it("passes valid MAC with dashes", () => {
        expect(
          new StringValidator().format("mac").parse("00-1A-2B-3C-4D-5E")
            .success,
        ).toBe(true);
      });
      it("fails invalid MAC", () => {
        expect(
          new StringValidator().format("mac").parse("not-a-mac").success,
        ).toBe(false);
      });
    });

    describe("datetime", () => {
      it("passes valid ISO datetime", () => {
        expect(
          new StringValidator().format("datetime").parse("2024-01-15T12:00:00Z")
            .success,
        ).toBe(true);
      });
      it("passes datetime with offset", () => {
        expect(
          new StringValidator()
            .format("datetime")
            .parse("2024-01-15T12:00:00+05:30").success,
        ).toBe(true);
      });
      it("passes datetime with ms", () => {
        expect(
          new StringValidator()
            .format("datetime")
            .parse("2024-01-15T12:00:00.123Z").success,
        ).toBe(true);
      });
      it("fails invalid datetime", () => {
        expect(
          new StringValidator().format("datetime").parse("not a datetime")
            .success,
        ).toBe(false);
      });
    });

    describe("numeric", () => {
      it("passes numeric string", () => {
        expect(
          new StringValidator().format("numeric").parse("12345").success,
        ).toBe(true);
      });
      it("passes negative numeric", () => {
        expect(
          new StringValidator().format("numeric").parse("-42.5").success,
        ).toBe(true);
      });
      it("fails non-numeric", () => {
        expect(
          new StringValidator().format("numeric").parse("abc").success,
        ).toBe(false);
      });
    });

    describe("alphanumeric", () => {
      it("passes alphanumeric", () => {
        expect(
          new StringValidator().format("alphanumeric").parse("abc123").success,
        ).toBe(true);
      });
      it("fails with spaces", () => {
        expect(
          new StringValidator().format("alphanumeric").parse("abc 123").success,
        ).toBe(false);
      });
    });

    describe("hex", () => {
      it("passes hex string", () => {
        expect(
          new StringValidator().format("hex").parse("1a2b3c").success,
        ).toBe(true);
      });
      it("passes uppercase hex", () => {
        expect(
          new StringValidator().format("hex").parse("DEADBEEF").success,
        ).toBe(true);
      });
      it("fails non-hex", () => {
        expect(new StringValidator().format("hex").parse("xyz").success).toBe(
          false,
        );
      });
    });

    describe("alphabetic", () => {
      it("passes alphabetic string", () => {
        expect(
          new StringValidator().format("alphabetic").parse("Hello").success,
        ).toBe(true);
      });
      it("fails with numbers", () => {
        expect(
          new StringValidator().format("alphabetic").parse("abc123").success,
        ).toBe(false);
      });
    });

    describe("creditCard", () => {
      it("passes valid Visa-like number", () => {
        expect(
          new StringValidator().format("creditCard").parse("4111111111111111")
            .success,
        ).toBe(true);
      });
      it("fails invalid credit card", () => {
        expect(
          new StringValidator().format("creditCard").parse("1234").success,
        ).toBe(false);
      });
    });

    describe("phone", () => {
      it("passes valid phone", () => {
        expect(
          new StringValidator().format("phone").parse("+14155552671").success,
        ).toBe(true);
      });
      it("passes phone without plus", () => {
        expect(
          new StringValidator().format("phone").parse("14155552671").success,
        ).toBe(true);
      });
      it("fails invalid phone", () => {
        expect(new StringValidator().format("phone").parse("abc").success).toBe(
          false,
        );
      });
    });
  });

  // +----------------------------+
  // | Transform + check ordering |
  // +----------------------------+
  describe("transforms run before checks", () => {
    it("trim then minLength: trimmed value is checked", () => {
      // "  ab  " trimmed = "ab" (len 2), minLength(3) fails
      expect(
        new StringValidator().trim().minLength(3).parse("  ab  ").success,
      ).toBe(false);
    });

    it("toUpperCase then enum check", () => {
      const v = new StringValidator().toUpperCase().enum(["HELLO"]);
      expect(v.parse("hello")).toEqual({ success: true, data: "HELLO" });
    });

    it("prefix then contains", () => {
      const v = new StringValidator().prefix("Hi ").contains("Hi");
      expect(v.parse("there")).toEqual({ success: true, data: "Hi there" });
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("returns only the first issue when abortEarly is true", () => {
      const v = new StringValidator().minLength(10).maxLength(2);
      const result = v.parse("hello", { path: "", abortEarly: true });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("returns all issues when abortEarly is false", () => {
      const v = new StringValidator().minLength(10).maxLength(2);
      const result = v.parse("hello", { path: "", abortEarly: false });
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
    it("preserves trim", () => {
      const v = new StringValidator().trim();
      const c = v.clone();
      expect(c.parse("  hi  ")).toEqual({ success: true, data: "hi" });
    });

    it("preserves casing", () => {
      const v = new StringValidator().toUpperCase();
      const c = v.clone();
      expect(c.parse("hello")).toEqual({ success: true, data: "HELLO" });
    });

    it("preserves prefix", () => {
      const v = new StringValidator().prefix("X");
      const c = v.clone();
      expect(c.parse("y")).toEqual({ success: true, data: "Xy" });
    });

    it("preserves suffix", () => {
      const v = new StringValidator().suffix("!");
      const c = v.clone();
      expect(c.parse("hi")).toEqual({ success: true, data: "hi!" });
    });

    it("preserves replace", () => {
      const v = new StringValidator().replace("a", "b");
      const c = v.clone();
      expect(c.parse("aaa")).toEqual({ success: true, data: "baa" });
    });

    it("preserves minLength", () => {
      const v = new StringValidator().minLength(3);
      const c = v.clone();
      expect(c.parse("ab").success).toBe(false);
    });

    it("preserves maxLength", () => {
      const v = new StringValidator().maxLength(3);
      const c = v.clone();
      expect(c.parse("abcd").success).toBe(false);
    });

    it("preserves length", () => {
      const v = new StringValidator().length(3);
      const c = v.clone();
      expect(c.parse("abc").success).toBe(true);
      expect(c.parse("abcd").success).toBe(false);
    });

    it("preserves enum", () => {
      const v = new StringValidator().enum(["a", "b"]);
      const c = v.clone();
      expect(c.parse("a").success).toBe(true);
      expect(c.parse("c").success).toBe(false);
    });

    it("preserves regex", () => {
      const v = new StringValidator().regex(/^\d+$/);
      const c = v.clone();
      expect(c.parse("123").success).toBe(true);
      expect(c.parse("abc").success).toBe(false);
    });

    it("preserves contains", () => {
      const v = new StringValidator().contains("x");
      const c = v.clone();
      expect(c.parse("axb").success).toBe(true);
      expect(c.parse("abc").success).toBe(false);
    });

    it("preserves startsWith", () => {
      const v = new StringValidator().startsWith("ab");
      const c = v.clone();
      expect(c.parse("abc").success).toBe(true);
      expect(c.parse("xyz").success).toBe(false);
    });

    it("preserves endsWith", () => {
      const v = new StringValidator().endsWith("bc");
      const c = v.clone();
      expect(c.parse("abc").success).toBe(true);
      expect(c.parse("xyz").success).toBe(false);
    });

    it("preserves format", () => {
      const v = new StringValidator().format("email");
      const c = v.clone();
      expect(c.parse("a@b.com").success).toBe(true);
      expect(c.parse("nope").success).toBe(false);
    });

    it("preserves coerce", () => {
      const v = new StringValidator().coerce();
      const c = v.clone();
      expect(c.parse(42)).toEqual({ success: true, data: "42" });
    });

    it("is independent from original", () => {
      const v = new StringValidator();
      const c = v.clone();
      c.trim();
      expect(v.parse("  hi  ")).toEqual({ success: true, data: "  hi  " });
      expect(c.parse("  hi  ")).toEqual({ success: true, data: "hi" });
    });
  });
});
