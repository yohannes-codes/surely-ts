import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { utils } from "../../utils/utils.js";

export class EnumValidator<
  const T extends readonly (string | number)[],
> extends BaseValidator<T[number]> {
  _type!: T[number];

  private readonly _options: T;

  constructor(options: T) {
    super();

    if (options.length > 0) this._options = options;
    else throw new Error("Enum must have at least one element.");
  }

  clone(): this {
    const cloned = new EnumValidator(this._options);

    this._copyBaseConfigTo(cloned);

    return cloned as unknown as this;
  }

  protected _parse(input: any, options: ParseOptions): SurelyResult<T[number]> {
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
