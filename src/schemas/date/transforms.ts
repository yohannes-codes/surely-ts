import type { TransformType } from "../../core/types/transform.js";
import type { DateBoundaryMode, DateOffset } from "./types.js";

export const shift: TransformType<Date> = (
  input: Date,
  options: { offset: DateOffset },
): Date => {
  const result = new Date(input);
  result.setUTCFullYear(result.getUTCFullYear() + (options.offset.years ?? 0));
  result.setUTCMonth(result.getUTCMonth() + (options.offset.months ?? 0));
  result.setUTCDate(result.getUTCDate() + (options.offset.days ?? 0));
  result.setUTCHours(result.getUTCHours() + (options.offset.hours ?? 0));
  result.setUTCMinutes(result.getUTCMinutes() + (options.offset.minutes ?? 0));
  result.setUTCSeconds(result.getUTCSeconds() + (options.offset.seconds ?? 0));
  result.setUTCMilliseconds(
    result.getUTCMilliseconds() + (options.offset.milliseconds ?? 0),
  );

  return result;
};

export const applyBoundary: TransformType<Date> = (
  input: Date,
  options: { boundary: DateBoundaryMode },
): Date => {
  const result = new Date(input);
  const { unit, kind } = options.boundary;

  switch (unit) {
    case "year":
      if (kind === "startOf") {
        result.setUTCMonth(0, 1);
        result.setUTCHours(0, 0, 0, 0);
      } else {
        result.setUTCMonth(11, 31);
        result.setUTCHours(23, 59, 59, 999);
      }
      break;
    case "month":
      if (kind === "startOf") {
        result.setUTCDate(1);
        result.setUTCHours(0, 0, 0, 0);
      } else {
        result.setUTCDate(
          new Date(
            Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
          ).getUTCDate(),
        );
        result.setUTCHours(23, 59, 59, 999);
      }
      break;
    case "day":
      if (kind === "startOf") {
        result.setUTCHours(0, 0, 0, 0);
      } else {
        result.setUTCHours(23, 59, 59, 999);
      }
      break;
    case "hour":
      if (kind === "startOf") {
        result.setUTCMinutes(0, 0, 0);
      } else {
        result.setUTCMinutes(59, 59, 999);
      }
      break;
    case "minute":
      if (kind === "startOf") {
        result.setUTCSeconds(0, 0);
      } else {
        result.setUTCSeconds(59, 999);
      }
      break;
    case "second":
      if (kind === "startOf") {
        result.setUTCMilliseconds(0);
      } else {
        result.setUTCMilliseconds(999);
      }
      break;
  }

  return result;
};
