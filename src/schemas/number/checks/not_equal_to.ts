import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkNotEqualTo: CheckType<number> = (
  input: number,
  path: string,
  options: { value: number },
): SurelyIssue | null => {
  return input !== options.value
    ? null
    : {
        code: "invalid_number_value",
        path,
        message: `Expected a number not equal to ${options.value}, but received ${input}.`,
        input,
      };
};
