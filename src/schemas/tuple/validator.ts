import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { tupleNormalize } from "./normalize.js";
import { utils } from "../../utils/utils.js";

type InferValidator<V> = V extends BaseValidator<infer U> ? U : never;

type InferTuple<
  T extends readonly BaseValidator<any>[],
  R extends BaseValidator<any> | undefined = undefined,
> =
  R extends BaseValidator<any>
    ? [...{ [K in keyof T]: InferValidator<T[K]> }, ...InferValidator<R>[]]
    : { [K in keyof T]: InferValidator<T[K]> };

export class TupleValidator<
  const T extends readonly BaseValidator<any>[],
  R extends BaseValidator<any> | undefined = undefined,
> extends BaseValidator<InferTuple<T, R>> {
  _type!: InferTuple<T, R>;

  private readonly _items: T;
  private readonly _rest?: R;

  // +----------------------+
  // | Transform properties |
  // +----------------------+
  private _separator: string | RegExp = ",";

  constructor(items: T, rest?: R) {
    super();
    this._items = items;
    if (rest !== undefined) this._rest = rest;
  }

  // +--------------------+
  // | Transform methods  |
  // +--------------------+
  separator(separator: string | RegExp): this {
    this._separator = separator;
    return this;
  }

  rest<I>(item: BaseValidator<I>): TupleValidator<T, BaseValidator<I>> {
    if (this._rest) {
      throw new Error("Rest validator is already defined.");
    }

    return new TupleValidator(this._items as any, item);
  }

  clone(): this {
    const cloned = new TupleValidator(this._items, this._rest);

    this._copyBaseConfigTo(cloned);

    if (this._separator !== ",") cloned.separator(this._separator);

    return cloned as unknown as this;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<InferTuple<T, R>> {
    // +-----------+
    // | Normalize |
    // +-----------+
    const normalized = tupleNormalize(input, this._coerce, options.path, {
      separator: this._separator,
    });

    if (!Array.isArray(normalized)) {
      return utils.failure([normalized]);
    }

    if (this._rest) {
      if (normalized.length < this._items.length) {
        return utils.failure([
          {
            code: "invalid_tuple_length",
            path: options.path,
            message: `Expected a tuple of length >= ${this._items.length}, but received an array of length ${normalized.length}.`,
            input,
          },
        ]);
      }
    } else {
      if (normalized.length !== this._items.length) {
        return utils.failure([
          {
            code: "invalid_tuple_length",
            path: options.path,
            message: `Expected a tuple of length ${this._items.length}, but received an array of length ${normalized.length}.`,
            input,
          },
        ]);
      }
    }

    let output: InferTuple<T, R> = [] as unknown as InferTuple<T, R>;
    const issues: SurelyIssue[] = [];

    // +------------------+
    // | Items Validation |
    // +------------------+
    for (let i = 0; i < this._items.length; i++) {
      const result = this._items[i].parse(normalized[i], {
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

    if (this._rest) {
      for (let i = this._items.length; i < normalized.length; i++) {
        const result = this._rest.parse(normalized[i], {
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
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
