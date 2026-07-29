import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";
import { applyBoundary } from "../transforms.js";
import type { DateBoundary } from "../types.js";

export const checkBefore: CheckType<Date> = (
  input: Date,
  path: string,
  options: { before: DateBoundary },
): SurelyIssue | null => {
  const inclusive = options.before.inclusive ?? false;
  const boundary = options.before.boundary;
  const beforeDate = boundary
    ? applyBoundary(options.before.date, { boundary })
    : options.before.date;

  const isValid = inclusive
    ? input.getTime() <= beforeDate.getTime()
    : input.getTime() < beforeDate.getTime();

  return isValid
    ? null
    : {
        code: "invalid_date_range",
        path,
        message: `Expected a date to be before ${beforeDate.toISOString()}${inclusive ? " or equal to" : ""}, but received ${input.toISOString()}.`,
        input,
      };
};
