export {
  BaseValidator,
  OptionalValidator,
  NullableValidator,
} from "./core/base.js";
export { BooleanValidator } from "./schemas/boolean/index.js";
export { NumberValidator } from "./schemas/number/index.js";
export { StringValidator } from "./schemas/string/index.js";
export { DateValidator } from "./schemas/date/index.js";
export { EnumValidator } from "./schemas/enum/index.js";
export { NativeEnumValidator } from "./schemas/native_enum/index.js";
export { ArrayValidator } from "./schemas/array/index.js";
export { TupleValidator } from "./schemas/tuple/index.js";
export { UnionValidator } from "./schemas/union/index.js";
export { ObjectValidator } from "./schemas/object/index.js";

export type { SurelyResult } from "./core/types/result.js";
export type { SurelyIssue } from "./core/types/issue.js";
export type { StringPatternType } from "./schemas/string/types.js";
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
} from "./schemas/date/index.js";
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
} from "./schemas/object/index.js";

import { BaseValidator } from "./core/base.js";
import { BooleanValidator } from "./schemas/boolean/index.js";
import { NumberValidator } from "./schemas/number/index.js";
import { StringValidator } from "./schemas/string/index.js";
import { DateValidator } from "./schemas/date/index.js";
import { EnumValidator } from "./schemas/enum/index.js";
import { NativeEnumValidator } from "./schemas/native_enum/index.js";
import { ArrayValidator } from "./schemas/array/index.js";
import { TupleValidator } from "./schemas/tuple/index.js";
import { UnionValidator } from "./schemas/union/index.js";
import { ObjectValidator } from "./schemas/object/index.js";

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
