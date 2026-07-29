import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";
import type { StringPatternType } from "../types.js";
import { stringPatterns } from "../regexp.js";

export const checkPattern: CheckType<string> = (
  input: string,
  path: string,
  options: { pattern: StringPatternType },
): SurelyIssue | null => {
  return stringPatterns[options.pattern].test(input)
    ? null
    : {
        code: "invalid_string_format",
        path,
        message: `Expected a string to match the pattern ${options.pattern}, but received ${input}.`,
        input,
      };
};
