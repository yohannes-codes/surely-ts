import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkDistinct: CheckType<any[]> = (
  input: any[],
  path: string,
): SurelyIssue | null => {
  const uniqueItems = new Set(input);
  return uniqueItems.size === input.length
    ? null
    : {
        code: "invalid_array_distinct",
        path,
        message: `Expected an array to have distinct items, but received duplicates.`,
        input,
      };
};
