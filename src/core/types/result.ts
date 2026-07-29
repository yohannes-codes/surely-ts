import type { SurelyIssue } from "./issue.js";

export type SurelyResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      issues: SurelyIssue[];
    };
