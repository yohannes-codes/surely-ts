import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkMinLength: CheckType<any[]> = (
  input: any[],
  path: string,
  options: { minLength: number },
): SurelyIssue | null => {
  return input.length >= options.minLength
    ? null
    : {
        code: "invalid_array_length",
        path,
        message: `Expected an array to have at least ${options.minLength} items, but received ${input.length} items.`,
        input,
      };
};
