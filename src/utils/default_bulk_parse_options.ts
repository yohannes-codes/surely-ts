import type { BulkParseOptions } from "../core/types/bulk_parse_options.js";

export const defaultBulkParseOptions: BulkParseOptions = {
  path: "",
  abortEarly: false,
  perItemAbortEarly: false,
};
