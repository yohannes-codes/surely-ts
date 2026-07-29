import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkMaxLength: CheckType<any[]> = (
  input: any[],
  path: string,
  options: { maxLength: number },
): SurelyIssue | null => {
  return input.length <= options.maxLength
    ? null
    : {
        code: "invalid_array_length",
        path,
        message: `Expected an array to have at most ${options.maxLength} items, but received ${input.length} items.`,
        input,
      };
};
