import type { SurelyIssue } from "../../core/types/issue.js";
import type { NormalizeType } from "../../core/types/normalize.js";

export const arrayNormalize: NormalizeType<any[]> = (
  input: any,
  coerce: boolean,
  path: string = "",
  options: { separator?: string } = {},
): any[] | SurelyIssue => {
  if (Array.isArray(input)) {
    return input;
  }

  if (coerce) {
    if (typeof input === "string") {
      const separator = options.separator ?? ",";
      return input.split(separator).map((item) => item.trim());
    }
  }

  return {
    code: "invalid_type_error",
    message: `Expected an array value, but received a ${typeof input}.`,
    path,
    input,
  };
};
