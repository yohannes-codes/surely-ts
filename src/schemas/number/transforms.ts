import type { TransformType } from "../../core/types/transform.js";

export const round: TransformType<number> = (
  input: number,
  options: { mode: "round" | "floor" | "ceil" },
): number => {
  switch (options.mode) {
    case "round":
      return Math.round(input);
    case "floor":
      return Math.floor(input);
    case "ceil":
      return Math.ceil(input);
    default:
      return input;
  }
};

export const clamp: TransformType<number> = (
  input: number,
  options: { min?: number; max?: number },
): number => {
  if (options.min !== undefined && input < options.min) return options.min;
  if (options.max !== undefined && input > options.max) return options.max;
  return input;
};
