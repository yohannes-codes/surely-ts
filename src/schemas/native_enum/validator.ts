import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { utils } from "../../utils/utils.js";

export class NativeEnumValidator<
  T extends Record<string, string | number>,
> extends BaseValidator<T[keyof T]> {
  _type!: T[keyof T];

  private readonly _enumObject: T;
  private readonly _options: readonly T[keyof T][];

  constructor(options: T) {
    super();

    this._enumObject = options;

    this._options = Object.keys(options)
      .filter((key) => Number.isNaN(Number(key)))
      .map((key) => options[key as keyof T]);

    if (this._options.length === 0) {
      throw new Error("Enum must have at least one element.");
    }
  }

  clone(): this {
    const cloned = new NativeEnumValidator(this._enumObject);

    this._copyBaseConfigTo(cloned);

    return cloned as unknown as this;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<T[keyof T]> {
    return this._options.includes(input)
      ? utils.success(input)
      : utils.failure([
          {
            code: "invalid_enum_value",
            path: options.path,
            message: `Expected the value to be one of: ${this._options.join(", ")}, but received: ${input}`,
            input,
          } as SurelyIssue,
        ]);
  }
}
