import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkContains: CheckType<string> = (
  input: string,
  path: string,
  options: { substring: string },
): SurelyIssue | null => {
  return input.includes(options.substring)
    ? null
    : {
        code: "invalid_string_content",
        path,
        message: `Expected a string to contain "${options.substring}", but received "${input}".`,
        input,
      };
};
