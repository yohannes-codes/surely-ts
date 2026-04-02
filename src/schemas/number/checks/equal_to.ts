import type { CheckType } from "../../../core/types/check";
import type { SurelyIssue } from "../../../core/types/issue";

export const checkEqualTo: CheckType<number> = (
  input: number,
  path: string,
  options: { value: number },
): SurelyIssue | null => {
  return input === options.value
    ? null
    : {
        code: "invalid_number_value",
        path,
        message: `Expected a number equal to ${options.value}, but received ${input}.`,
        input,
      };
};
