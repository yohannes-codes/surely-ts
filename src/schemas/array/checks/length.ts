import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkLength: CheckType<any[]> = (
  input: any[],
  path: string,
  options: { length: number },
): SurelyIssue | null => {
  return input.length === options.length
    ? null
    : {
        code: "invalid_array_length",
        path,
        message: `Expected an array to have exactly ${options.length} items, but received ${input.length} items.`,
        input,
      };
};
