import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

const isPositive: CheckType<number> = (
  input: number,
  path: string,
): SurelyIssue | null => {
  return input > 0
    ? null
    : {
        code: "invalid_number_sign",
        path,
        message: `Expected a positive number, but received ${input}.`,
        input,
      };
};

const isNegative: CheckType<number> = (
  input: number,
  path: string,
): SurelyIssue | null => {
  return input < 0
    ? null
    : {
        code: "invalid_number_sign",
        path,
        message: `Expected a negative number, but received ${input}.`,
        input,
      };
};

export const checkNumberSign: CheckType<number> = (
  input: number,
  path: string,
  options: { sign: "positive" | "negative" },
): SurelyIssue | null => {
  return options.sign === "positive"
    ? isPositive(input, path)
    : isNegative(input, path);
};
