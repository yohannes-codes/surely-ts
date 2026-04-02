import type { CheckType } from "../../../core/types/check";
import type { SurelyIssue } from "../../../core/types/issue";
import type { StringPatternType } from "../types";
import { stringPatterns } from "../regexp";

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
