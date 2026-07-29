import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { arrayNormalize } from "./normalize.js";
import { compact } from "./transforms.js";
import {
  checkMinLength,
  checkMaxLength,
  checkLength,
  checkDistinct,
} from "./checks/index.js";
import { utils } from "../../utils/utils.js";

type InferArray<T extends BaseValidator<any>> =
  T extends BaseValidator<infer U> ? U[] : never;

export class ArrayValidator<T extends BaseValidator<any>> extends BaseValidator<
  InferArray<T>
> {
  _type!: InferArray<T>;

  private readonly _item: T;

  // +----------------------+
  // | Transform properties |
  // +----------------------+
  private _separator: string | RegExp = ",";
  private _compact: boolean = false;

  // +-------------------+
  // | Checks properties |
  // +-------------------+
  private _minLength?: number;
  private _maxLength?: number;
  private _length?: number;
  private _distinct?: boolean;

  constructor(item: T) {
    super();
    this._item = item;
  }

  // +--------------------+
  // | Transform methods  |
  // +--------------------+
  compact(): this {
    this._compact = true;
    return this;
  }

  separator(separator: string | RegExp): this {
    this._separator = separator;
    return this;
  }

  // +----------------+
  // | Check methods  |
  // +----------------+
  minLength(length: number): this {
    this._minLength = length;
    return this;
  }

  maxLength(length: number): this {
    this._maxLength = length;
    return this;
  }

  length(length: number): this {
    this._length = length;
    return this;
  }

  nonEmpty(): this {
    this._minLength = 1;
    return this;
  }

  distinct(): this {
    this._distinct = true;
    return this;
  }

  clone(): this {
    const cloned = new ArrayValidator(this._item.clone());

    this._copyBaseConfigTo(cloned);

    if (this._separator !== ",") cloned.separator(this._separator);
    if (this._compact) cloned.compact();
    if (this._minLength !== undefined) cloned.minLength(this._minLength);
    if (this._maxLength !== undefined) cloned.maxLength(this._maxLength);
    if (this._length !== undefined) cloned.length(this._length);
    if (this._distinct) cloned.distinct();

    return cloned as this;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<InferArray<T>> {
    // +-----------+
    // | Normalize |
    // +-----------+
    const normalized = arrayNormalize(input, this._coerce, options.path, {
      separator: this._separator,
    });

    if (!Array.isArray(normalized)) {
      return utils.failure([normalized]);
    }

    // +------------+
    // | Transforms |
    // +------------+
    let transformed = normalized;

    if (this._compact) {
      transformed = compact(transformed);
    }

    let output: InferArray<T> = [] as unknown as InferArray<T>;
    const issues: SurelyIssue[] = [];

    // +------------------+
    // | Items Validation |
    // +------------------+
    for (let i = 0; i < transformed.length; i++) {
      const result = this._item.parse(transformed[i], {
        path: utils.makePath(options.path, String(i)),
        abortEarly: options.abortEarly,
      });

      if (!result.success) {
        if (options.abortEarly) return utils.failure(result.issues);
        else issues.push(...result.issues);
      } else {
        (output as any)[i] = result.data;
      }
    }

    // +---------+
    // | Checks  |
    // +---------+
    if (this._minLength !== undefined) {
      const minLengthIssue = checkMinLength(output, options.path, {
        minLength: this._minLength,
      });

      if (minLengthIssue) {
        if (options.abortEarly) return utils.failure([minLengthIssue]);
        else issues.push(minLengthIssue);
      }
    }

    if (this._maxLength !== undefined) {
      const maxLengthIssue = checkMaxLength(output, options.path, {
        maxLength: this._maxLength,
      });

      if (maxLengthIssue) {
        if (options.abortEarly) return utils.failure([maxLengthIssue]);
        else issues.push(maxLengthIssue);
      }
    }

    if (this._length !== undefined) {
      const lengthIssue = checkLength(output, options.path, {
        length: this._length,
      });

      if (lengthIssue) {
        if (options.abortEarly) return utils.failure([lengthIssue]);
        else issues.push(lengthIssue);
      }
    }

    if (this._distinct) {
      const distinctIssue = checkDistinct(output, options.path);

      if (distinctIssue) {
        if (options.abortEarly) return utils.failure([distinctIssue]);
        else issues.push(distinctIssue);
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
