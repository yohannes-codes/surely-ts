import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

export const checkUpperBound: CheckType<number> = (
  input: number,
  path: string,
  options: { max: number; inclusive?: boolean },
): SurelyIssue | null => {
  const inclusive = options.inclusive === true;
  const isInvalid = inclusive ? input > options.max : input >= options.max;

  return !isInvalid
    ? null
    : {
        code: "invalid_number_range",
        path,
        message: inclusive
          ? `Expected a number less than or equal to ${options.max}, but received ${input}.`
          : `Expected a number less than ${options.max}, but received ${input}.`,
        input,
      };
};
