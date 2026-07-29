import type { SurelyIssue } from "../../core/types/issue.js";
import type { NormalizeType } from "../../core/types/normalize.js";

export const booleanNormalize: NormalizeType<boolean> = (
  input: any,
  coerce: boolean,
  path: string = "",
): boolean | SurelyIssue => {
  if (typeof input === "boolean") {
    return input;
  }

  if (coerce) {
    if (typeof input === "string") {
      const lowerInput = input.toLowerCase();
      if (lowerInput === "true") return true;
      if (lowerInput === "false") return false;
    } else if (typeof input === "number") {
      if (input === 1) return true;
      if (input === 0) return false;
    }
  }

  return {
    code: "invalid_type_error",
    message: `Expected a boolean value, but received a ${typeof input}.`,
    path,
    input,
  };
};
