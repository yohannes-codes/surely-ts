import type { TransformType } from "../../core/types/transform.js";

export const toggle: TransformType<boolean> = (input: boolean): boolean => {
  return !input;
};
