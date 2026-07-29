import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

const isEven: CheckType<number> = (
  input: number,
  path: string,
): SurelyIssue | null => {
  return Number.isInteger(input) && input % 2 === 0
    ? null
    : {
        code: "invalid_number_parity",
        path,
        message: `Expected an even number, but received ${input}.`,
        input,
      };
};

const isOdd: CheckType<number> = (
  input: number,
  path: string,
): SurelyIssue | null => {
  return Number.isInteger(input) && input % 2 !== 0
    ? null
    : {
        code: "invalid_number_parity",
        path,
        message: `Expected an odd number, but received ${input}.`,
        input,
      };
};

export const checkNumberParity: CheckType<number> = (
  input: number,
  path: string,
  options: { parity: "even" | "odd" },
): SurelyIssue | null => {
  return options.parity === "even" ? isEven(input, path) : isOdd(input, path);
};
