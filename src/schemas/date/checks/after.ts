import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";
import { applyBoundary } from "../transforms.js";
import type { DateBoundary } from "../types.js";

export const checkAfter: CheckType<Date> = (
  input: Date,
  path: string,
  options: { after: DateBoundary },
): SurelyIssue | null => {
  const inclusive = options.after.inclusive ?? false;
  const boundary = options.after.boundary;
  const afterDate = boundary
    ? applyBoundary(options.after.date, { boundary })
    : options.after.date;

  const isValid = inclusive
    ? input.getTime() >= afterDate.getTime()
    : input.getTime() > afterDate.getTime();

  return isValid
    ? null
    : {
        code: "invalid_date_range",
        path,
        message: `Expected a date to be after ${afterDate.toISOString()}${inclusive ? " or equal to" : ""}, but received ${input.toISOString()}.`,
        input,
      };
};
