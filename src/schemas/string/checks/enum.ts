import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkEnum: CheckType<string> = (
  input: string,
  path: string,
  options: { enum: string[] },
): SurelyIssue | null => {
  return options.enum.includes(input)
    ? null
    : {
        code: "invalid_string_value",
        path,
        message: `Expected a string to be one of ${options.enum.join(", ")}, but received ${input}.`,
        input,
      };
};
