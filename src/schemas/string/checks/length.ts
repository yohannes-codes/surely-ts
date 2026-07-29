import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkLength: CheckType<string> = (
  input: string,
  path: string,
  options: { length: number },
): SurelyIssue | null => {
  return input.length === options.length
    ? null
    : {
        code: "invalid_string_length",
        path,
        message: `Expected a string to be exactly ${options.length} characters, but received ${input.length} characters.`,
        input,
      };
};
