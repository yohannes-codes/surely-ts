import type { SurelyIssue } from "./issue.js";

export type NormalizeType<T> = (
  value: any,
  coerce: boolean,
  path?: string,
  options?: any,
) => SurelyIssue | T;
