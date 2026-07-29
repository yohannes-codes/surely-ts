import type { SurelyIssue } from "../../core/types/issue.js";
import type { NormalizeType } from "../../core/types/normalize.js";

export const dateNormalize: NormalizeType<Date> = (
  input: any,
  coerce: boolean,
  path: string = "",
): Date | SurelyIssue => {
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return new Date(input);
  }

  if (coerce) {
    if (typeof input === "string" || typeof input === "number") {
      const date = new Date(input);
      if (!Number.isNaN(date.getTime())) return new Date(date);
    }
  }

  return {
    code: "invalid_type_error",
    message: `Expected a Date value, but received a ${typeof input}.`,
    path,
    input,
  };
};
