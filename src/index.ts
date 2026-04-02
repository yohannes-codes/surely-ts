export {
  BaseValidator,
  OptionalValidator,
  NullableValidator,
} from "./core/base";
export { BooleanValidator } from "./schemas/boolean";
export { NumberValidator } from "./schemas/number";
export { StringValidator } from "./schemas/string";
export { DateValidator } from "./schemas/date";
export { EnumValidator } from "./schemas/enum";
export { NativeEnumValidator } from "./schemas/native_enum";
export { ArrayValidator } from "./schemas/array";
export { TupleValidator } from "./schemas/tuple";
export { UnionValidator } from "./schemas/union";
export { ObjectValidator } from "./schemas/object";

export type { SurelyResult } from "./core/types/result";
export type { SurelyIssue } from "./core/types/issue";
export type { StringPatternType } from "./schemas/string/types";
export type {
  DateOffset,
  DateBoundaryMode,
  DateBoundaryUnit,
  DateBoundary,
  DateBoundaryOptions,
  MonthInput,
  DateParts,
  DayOfMonthValue,
  DayOfWeekInput,
  HourValue,
  MinuteValue,
  SecondValue,
} from "./schemas/date";
export type {
  ObjectShape,
  ObjectOutput,
  PartialShape,
  RequiredShape,
  PickShape,
  OmitShape,
  ExtendShape,
  MergeShape,
  OutputOf,
  Simplify,
} from "./schemas/object";

import { BaseValidator } from "./core/base";
import { BooleanValidator } from "./schemas/boolean";
import { NumberValidator } from "./schemas/number";
import { StringValidator } from "./schemas/string";
import { DateValidator } from "./schemas/date";
import { EnumValidator } from "./schemas/enum";
import { NativeEnumValidator } from "./schemas/native_enum";
import { ArrayValidator } from "./schemas/array";
import { TupleValidator } from "./schemas/tuple";
import { UnionValidator } from "./schemas/union";
import { ObjectValidator } from "./schemas/object";

export const surely = {
  boolean: () => new BooleanValidator(),
  bool: () => new BooleanValidator(),
  number: () => new NumberValidator(),
  num: () => new NumberValidator(),
  string: () => new StringValidator(),
  str: () => new StringValidator(),
  date: () => new DateValidator(),
  dt: () => new DateValidator(),
  enum: <const T extends readonly (string | number)[]>(options: T) =>
    new EnumValidator(options),
  nativeEnum: <T extends Record<string, string | number>>(options: T) =>
    new NativeEnumValidator(options),
  array: <T extends BaseValidator<any>>(item: T) => new ArrayValidator(item),
  union: <T extends readonly BaseValidator<any>[]>(validators: T) =>
    new UnionValidator(validators),

  tuple: <const T extends readonly BaseValidator<any>[]>(items: T) =>
    new TupleValidator(items),
  object: <T extends Record<string, BaseValidator<any>>>(shape: T) =>
    new ObjectValidator(shape),
};
