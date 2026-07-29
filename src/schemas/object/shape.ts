import {
  NullableValidator,
  OptionalAndNullableValidator,
  OptionalValidator,
} from "../../core/base.js";
import type {
  ExtendShape,
  MergeShape,
  ObjectShape,
  OmitShape,
  PartialShape,
  PickShape,
  RequiredShape,
} from "./types.js";

export function makePartialShape<T extends ObjectShape>(
  schema: T,
): PartialShape<T> {
  const newShape = {} as PartialShape<T>;

  for (const key in schema) {
    const validator = schema[key];

    if (
      validator instanceof OptionalValidator ||
      validator instanceof OptionalAndNullableValidator
    ) {
      newShape[key] = validator.clone() as PartialShape<T>[typeof key];
    } else if (validator instanceof NullableValidator) {
      newShape[key] = validator
        .cloneInner()
        .optionalAndNullable() as PartialShape<T>[typeof key];
    } else {
      newShape[key] = validator
        .clone()
        .optional() as PartialShape<T>[typeof key];
    }
  }

  return newShape;
}

export function makeRequiredShape<T extends ObjectShape>(
  schema: T,
): RequiredShape<T> {
  const newShape = {} as RequiredShape<T>;

  for (const key in schema) {
    const validator = schema[key];

    if (
      validator instanceof OptionalValidator ||
      validator instanceof OptionalAndNullableValidator
    ) {
      newShape[key] = validator.cloneInner() as RequiredShape<T>[typeof key];
    } else if (validator instanceof NullableValidator) {
      newShape[key] = validator
        .cloneInner()
        .nullable() as RequiredShape<T>[typeof key];
    } else {
      newShape[key] = validator.clone() as RequiredShape<T>[typeof key];
    }
  }

  return newShape;
}

export function makePickShape<
  T extends ObjectShape,
  K extends readonly (keyof T)[],
>(schema: T, keys: K): PickShape<T, K[number]> {
  const pickedShape = {} as PickShape<T, K[number]>;

  for (const key of keys) {
    pickedShape[key] = schema[key] as PickShape<T, K[number]>[typeof key];
  }

  return pickedShape;
}

export function makeOmitShape<
  T extends ObjectShape,
  K extends readonly (keyof T)[],
>(schema: T, keys: K): OmitShape<T, K[number]> {
  const omittedShape = {} as OmitShape<T, K[number]>;
  const keySet = new Set<keyof T>(keys as readonly (keyof T)[]);

  for (const key in schema) {
    if (!keySet.has(key)) {
      omittedShape[key as unknown as keyof OmitShape<T, K[number]>] = schema[
        key
      ] as unknown as OmitShape<T, K[number]>[keyof OmitShape<T, K[number]>];
    }
  }

  return omittedShape;
}

export function makeExtendShape<T extends ObjectShape, U extends ObjectShape>(
  schema: T,
  extension: U,
): ExtendShape<T, U> {
  return {
    ...schema,
    ...extension,
  } as ExtendShape<T, U>;
}

export function makeMergeShape<T extends ObjectShape, U extends ObjectShape>(
  left: T,
  right: U,
): MergeShape<T, U> {
  return {
    ...left,
    ...right,
  } as MergeShape<T, U>;
}

export function cloneSchema<T extends ObjectShape>(schema: T): T {
  const clonedShape = {} as T;

  for (const key in schema) {
    clonedShape[key] = schema[key].clone();
  }

  return clonedShape;
}
