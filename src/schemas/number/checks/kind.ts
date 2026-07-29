import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

const isInteger = (input: number, path: string): SurelyIssue | null => {
  return Number.isFinite(input) && Number.isInteger(input)
    ? null
    : {
        code: "invalid_number_kind",
        path,
        message: `Expected an integer, but received ${input}.`,
        input,
      };
};

const isFloat = (input: number, path: string): SurelyIssue | null => {
  return Number.isFinite(input) && !Number.isInteger(input)
    ? null
    : {
        code: "invalid_number_kind",
        path,
        message: `Expected a float, but received ${input}.`,
        input,
      };
};

export const checkNumberKind: CheckType<number> = (
  input: number,
  path: string,
  options: { kind: "integer" | "float" },
): SurelyIssue | null => {
  return options.kind === "integer"
    ? isInteger(input, path)
    : isFloat(input, path);
};
