import type { SurelyIssue } from "./issue";

export type NormalizeType<T> = (
  value: any,
  coerce: boolean,
  path?: string,
  options?: any,
) => SurelyIssue | T;
