import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkLowerBound: CheckType<number> = (
  input: number,
  path: string,
  options: { min: number; inclusive?: boolean },
): SurelyIssue | null => {
  const inclusive = options.inclusive === true;
  const isInvalid = inclusive ? input < options.min : input <= options.min;

  return !isInvalid
    ? null
    : {
        code: "invalid_number_range",
        path,
        message: inclusive
          ? `Expected a number greater than or equal to ${options.min}, but received ${input}.`
          : `Expected a number greater than ${options.min}, but received ${input}.`,
        input,
      };
};
