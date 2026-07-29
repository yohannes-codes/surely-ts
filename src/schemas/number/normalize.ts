import type { SurelyIssue } from "../../core/types/issue.js";
import type { NormalizeType } from "../../core/types/normalize.js";

export const numberNormalize: NormalizeType<number> = (
  input: any,
  coerce: boolean,
  path: string = "",
): number | SurelyIssue => {
  if (typeof input === "number") {
    return input;
  }

  if (coerce) {
    if (typeof input === "string") {
      const parsed = parseFloat(input.trim());
      if (!isNaN(parsed)) return parsed;
    }
  }

  return {
    code: "type_error",
    message: `Expected a number value, but received a ${typeof input}.`,
    path,
    input,
  };
};
