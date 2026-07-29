import { SurelyIssue } from "../core/types/issue.js";

function isObject(value: any): value is Record<string, any> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function success<T>(data: T): { success: true; data: T } {
  return { success: true, data };
}

function failure(issues: SurelyIssue[]): {
  success: false;
  issues: SurelyIssue[];
} {
  return { success: false, issues: issues };
}

function getDataType(value: any): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (value instanceof Date) return "date";
  return typeof value;
}

const makePath = (p: string, key: string) => (p ? `${p}.${key}` : key);

export const utils = { isObject, success, failure, makePath, getDataType };
