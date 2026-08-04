import { describe, expect, it } from "@jest/globals";
import { surely } from "../src/index.js";
import { BooleanValidator } from "../src/schemas/boolean/validator.js";
import { NumberValidator } from "../src/schemas/number/validator.js";
import { StringValidator } from "../src/schemas/string/validator.js";
import { DateValidator } from "../src/schemas/date/validator.js";
import { EnumValidator } from "../src/schemas/enum/validator.js";
import { NativeEnumValidator } from "../src/schemas/native_enum/validator.js";
import { ArrayValidator } from "../src/schemas/array/validator.js";
import { TupleValidator } from "../src/schemas/tuple/validator.js";
import { UnionValidator } from "../src/schemas/union/validator.js";
import { ObjectValidator } from "../src/schemas/object/validator.js";

describe("surely namespace (index.ts)", () => {
  it("boolean() returns BooleanValidator", () => {
    expect(surely.boolean()).toBeInstanceOf(BooleanValidator);
  });

  it("bool() returns BooleanValidator", () => {
    expect(surely.bool()).toBeInstanceOf(BooleanValidator);
  });

  it("number() returns NumberValidator", () => {
    expect(surely.number()).toBeInstanceOf(NumberValidator);
  });

  it("num() returns NumberValidator", () => {
    expect(surely.num()).toBeInstanceOf(NumberValidator);
  });

  it("string() returns StringValidator", () => {
    expect(surely.string()).toBeInstanceOf(StringValidator);
  });

  it("str() returns StringValidator", () => {
    expect(surely.str()).toBeInstanceOf(StringValidator);
  });

  it("date() returns DateValidator", () => {
    expect(surely.date()).toBeInstanceOf(DateValidator);
  });

  it("dt() returns DateValidator", () => {
    expect(surely.dt()).toBeInstanceOf(DateValidator);
  });

  it("enum() returns EnumValidator", () => {
    expect(surely.enum(["a", "b"] as const)).toBeInstanceOf(EnumValidator);
  });

  it("nativeEnum() returns NativeEnumValidator", () => {
    enum Color {
      Red = "red",
    }
    expect(surely.nativeEnum(Color)).toBeInstanceOf(NativeEnumValidator);
  });

  it("array() returns ArrayValidator", () => {
    expect(surely.array(surely.number())).toBeInstanceOf(ArrayValidator);
  });

  it("tuple() returns TupleValidator", () => {
    expect(
      surely.tuple([surely.string(), surely.number()] as const),
    ).toBeInstanceOf(TupleValidator);
  });

  it("union() returns UnionValidator", () => {
    expect(
      surely.union([surely.string(), surely.number()] as const),
    ).toBeInstanceOf(UnionValidator);
  });

  it("object() returns ObjectValidator", () => {
    expect(surely.object({ name: surely.string() })).toBeInstanceOf(
      ObjectValidator,
    );
  });

  // +-------------------------------+
  // | Factory validators work       |
  // +-------------------------------+
  it("factory validators produce working instances", () => {
    const schema = surely.object({
      name: surely.string().minLength(1),
      age: surely.number().positive(),
      active: surely.bool(),
      tags: surely.array(surely.str()),
      role: surely.enum(["admin", "user"] as const),
    });
    expect(
      schema.parse({
        name: "Alice",
        age: 30,
        active: true,
        tags: ["dev"],
        role: "admin",
      }).success,
    ).toBe(true);
  });
});
