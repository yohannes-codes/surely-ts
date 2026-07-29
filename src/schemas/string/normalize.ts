import type { SurelyIssue } from "../../core/types/issue.js";
import type { NormalizeType } from "../../core/types/normalize.js";

export const stringNormalize: NormalizeType<string> = (
  input: any,
  coerce: boolean,
  path: string = "",
): string | SurelyIssue => {
  if (typeof input === "string") {
    return input;
  }

  if (coerce) {
    if (
      typeof input === "number" ||
      typeof input === "bigint" ||
      input instanceof Number
    ) {
      return String(input.valueOf());
    } else if (typeof input === "boolean" || input instanceof Boolean) {
      return input.valueOf() ? "true" : "false";
    } else if (input instanceof Date && !Number.isNaN(input.getTime())) {
      return input.toISOString();
    }
  }

  return {
    code: "type_error",
    message: `Expected a string value, but received a ${typeof input}.`,
    path,
    input,
  };
};
