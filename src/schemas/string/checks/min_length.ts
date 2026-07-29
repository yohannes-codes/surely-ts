import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkMinLength: CheckType<string> = (
  input: string,
  path: string,
  options: { minLength: number },
): SurelyIssue | null => {
  return input.length >= options.minLength
    ? null
    : {
        code: "invalid_string_length",
        path,
        message: `Expected a string to be at least ${options.minLength} characters, but received ${input.length} characters.`,
        input,
      };
};
