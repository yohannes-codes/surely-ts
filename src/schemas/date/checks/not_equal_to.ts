import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";
import { applyBoundary } from "../transforms.js";
import { DateBoundaryMode } from "../types.js";

export const checkNotEqualTo: CheckType<Date> = (
  input: Date,
  path: string,
  options: { notEqualTo: { date: Date; boundary?: DateBoundaryMode } },
): SurelyIssue | null => {
  const boundary = options.notEqualTo.boundary;
  const notThisDate = boundary
    ? applyBoundary(options.notEqualTo.date, { boundary })
    : options.notEqualTo.date;

  const isValid = input.getTime() !== notThisDate.getTime();

  return isValid
    ? null
    : {
        code: "invalid_date_value",
        path,
        message: `Expected a date to not be equal to ${notThisDate.toISOString()}, but received ${input.toISOString()}.`,
        input,
      };
};
