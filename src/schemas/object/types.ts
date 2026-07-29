import type {
  BaseValidator,
  NullableValidator,
  OptionalAndNullableValidator,
  OptionalValidator,
} from "../../core/base.js";

export type ObjectShape = Record<string, BaseValidator<any>>;

export type OutputOf<V> = V extends BaseValidator<infer U> ? U : never;

export type Simplify<T> = { [K in keyof T]: T[K] } & {};

export type ObjectOutput<T extends ObjectShape> = Simplify<{
  [K in keyof T]: OutputOf<T[K]>;
}>;

export type PartialShape<T extends ObjectShape> = {
  [K in keyof T]: T[K] extends
    | OptionalValidator<any>
    | OptionalAndNullableValidator<any>
    ? T[K]
    : T[K] extends NullableValidator<infer U>
      ? OptionalAndNullableValidator<U>
      : OptionalValidator<OutputOf<T[K]>>;
};

export type RequiredShape<T extends ObjectShape> = {
  [K in keyof T]: T[K] extends OptionalValidator<any>
    ? ReturnType<T[K]["cloneInner"]>
    : T[K] extends OptionalAndNullableValidator<infer U>
      ? NullableValidator<U>
      : T[K];
};

export type PickShape<T extends ObjectShape, K extends keyof T> = {
  [P in K]: T[P];
};

export type OmitShape<T extends ObjectShape, K extends keyof T> = {
  [P in Exclude<keyof T, K>]: T[P];
};

export type ExtendShape<
  T extends ObjectShape,
  U extends ObjectShape,
> = Simplify<Omit<T, keyof U> & U>;

export type MergeShape<T extends ObjectShape, U extends ObjectShape> = Simplify<
  Omit<T, keyof U> & U
>;
