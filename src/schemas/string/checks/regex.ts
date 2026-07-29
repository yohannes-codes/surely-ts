import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkRegex: CheckType<string> = (
  input: string,
  path: string,
  options: { pattern: RegExp },
): SurelyIssue | null => {
  return options.pattern.test(input)
    ? null
    : {
        code: "invalid_string_format",
        path,
        message: `Expected a string to match the pattern ${options.pattern}, but received ${input}.`,
        input,
      };
};
