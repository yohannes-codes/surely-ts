import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkMultipleOf: CheckType<number> = (
  input: number,
  path: string,
  options: { factor: number },
): SurelyIssue | null => {
  return input % options.factor === 0
    ? null
    : {
        code: "invalid_number_multiple_of",
        path,
        message: `Expected a number that is a multiple of ${options.factor}, but received ${input}.`,
        input,
      };
};
