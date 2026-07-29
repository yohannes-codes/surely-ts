import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkStartsWith: CheckType<string> = (
  input: string,
  path: string,
  options: { startingString: string },
): SurelyIssue | null => {
  return input.startsWith(options.startingString)
    ? null
    : {
        code: "invalid_string_start",
        path,
        message: `Expected a string to start with "${options.startingString}", but received "${input}".`,
        input,
      };
};
