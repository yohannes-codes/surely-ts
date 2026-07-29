import type { TransformType } from "../../core/types/transform.js";

export const compact: TransformType<any[]> = (input: any[]): any[] => {
  return input.filter((item) => item !== null && item !== undefined);
};
