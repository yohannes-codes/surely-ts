import type { CheckType } from "../../../core/types/check";
import type { SurelyIssue } from "../../../core/types/issue";

export const checkLength: CheckType<string> = (
  input: string,
  path: string,
  options: { length: number },
): SurelyIssue | null => {
  return input.length === options.length
    ? null
    : {
        code: "invalid_string_length",
        path,
        message: `Expected a string to be exactly ${options.length} characters, but received ${input.length} characters.`,
        input,
      };
};
