import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkNotOneOf: CheckType<number> = (
  input: number,
  path: string,
  options: { values: number[] },
): SurelyIssue | null => {
  return options.values.includes(input)
    ? {
        code: "invalid_number_value",
        path,
        message: `Expected a number not equal to one of ${options.values.join(", ")}, but received ${input}.`,
        input,
      }
    : null;
};
