import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";

const isFalse: CheckType<boolean> = (
  input: boolean,
  path: string,
): SurelyIssue | null => {
  return input === false
    ? null
    : {
        code: "invalid_boolean_value",
        path,
        message: `Expected a "false" value, but received a ${input}.`,
        input,
      };
};

const isTrue: CheckType<boolean> = (
  input: boolean,
  path: string,
): SurelyIssue | null => {
  return input === true
    ? null
    : {
        code: "invalid_boolean_value",
        path,
        message: `Expected a "true" value, but received a ${input}.`,
        input,
      };
};

export const checkValue: CheckType<boolean> = (
  input: boolean,
  path: string,
  options: { expectedValue: boolean },
): SurelyIssue | null => {
  return options.expectedValue ? isTrue(input, path) : isFalse(input, path);
};
