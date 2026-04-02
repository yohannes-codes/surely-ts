import type { SurelyIssue } from "./issue";

export type CheckType<T> = (
  value: T,
  path: string,
  options?: any,
) => SurelyIssue | null;
