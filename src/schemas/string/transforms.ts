import type { TransformType } from "../../core/types/transform.js";

export const trim: TransformType<string> = (input: string): string => {
  return input.trim();
};

export const casing: TransformType<string> = (
  input: string,
  options: { mode: "upper" | "lower" },
): string => {
  switch (options.mode) {
    case "upper":
      return input.toUpperCase();
    case "lower":
      return input.toLowerCase();
    default:
      return input;
  }
};

export const prefix: TransformType<string> = (
  input: string,
  options: { prefix: string },
): string => {
  return options.prefix + input;
};

export const suffix: TransformType<string> = (
  input: string,
  options: { suffix: string },
): string => {
  return input + options.suffix;
};

export const replace: TransformType<string> = (
  input: string,
  options: { replace: [string | RegExp, string][] },
): string => {
  let output = input;
  for (const [searchValue, replaceValue] of options.replace) {
    output = output.replace(searchValue, replaceValue);
  }
  return output;
};
