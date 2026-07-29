import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkMaxLength: CheckType<string> = (
  input: string,
  path: string,
  options: { maxLength: number },
): SurelyIssue | null => {
  return input.length <= options.maxLength
    ? null
    : {
        code: "invalid_string_length",
        path,
        message: `Expected a string to be at most ${options.maxLength} characters, but received ${input.length} characters.`,
        input,
      };
};
