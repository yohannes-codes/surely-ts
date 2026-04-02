import type { CheckType } from "../../../core/types/check";
import type { SurelyIssue } from "../../../core/types/issue";

export const checkEndsWith: CheckType<string> = (
  input: string,
  path: string,
  options: { endingString: string },
): SurelyIssue | null => {
  return input.endsWith(options.endingString)
    ? null
    : {
        code: "invalid_string_end",
        path,
        message: `Expected a string to end with "${options.endingString}", but received "${input}".`,
        input,
      };
};
