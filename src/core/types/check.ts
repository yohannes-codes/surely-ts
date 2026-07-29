import type { SurelyIssue } from "./issue.js";

export type CheckType<T> = (
  value: T,
  path: string,
  options?: any,
) => SurelyIssue | null;
