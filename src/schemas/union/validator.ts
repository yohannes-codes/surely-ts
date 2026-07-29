import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { utils } from "../../utils/utils.js";

type InferValidatorType<V> = V extends BaseValidator<infer T> ? T : never;

type UnionOfValidators<T extends readonly BaseValidator<any>[]> =
  InferValidatorType<T[number]>;

export class UnionValidator<
  T extends readonly BaseValidator<any>[],
> extends BaseValidator<UnionOfValidators<T>> {
  _type!: UnionOfValidators<T>;

  validators: T;

  constructor(validators: T) {
    super();
    if (!Array.isArray(validators) || validators.length === 0)
      throw new Error("[UnionValidator] Must provide at least one validator.");

    this.validators = validators;
  }

  clone(): this {
    const cloned = new UnionValidator(this.validators);

    this._copyBaseConfigTo(cloned);

    return cloned as this;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<UnionOfValidators<T>> {
    const issues: SurelyIssue[] = [];

    for (const validator of this.validators) {
      const result = validator.parse(input, options);

      if (result.success) return utils.success(result.data);
      else issues.push(...result.issues);
    }

    return utils.failure(issues);
  }
}
