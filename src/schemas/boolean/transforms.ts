import type { TransformType } from "../../core/types/transform";

export const toggle: TransformType<boolean> = (input: boolean): boolean => {
  return !input;
};
