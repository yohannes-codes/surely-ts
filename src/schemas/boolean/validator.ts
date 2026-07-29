import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { booleanNormalize } from "./normalize.js";
import { checkValue } from "./checks/index.js";
import { toggle } from "./transforms.js";
import { utils } from "../../utils/utils.js";

export class BooleanValidator extends BaseValidator<boolean> {
  _type!: boolean;

  // +----------------------+
  // | Transform properties |
  // +----------------------+
  private _toggle?: boolean = undefined;

  // +-------------------+
  // | Checks properties |
  // +-------------------+
  private _value?: boolean = undefined;

  constructor() {
    super();
  }

  // +--------------------+
  // | Transforms methods |
  // +--------------------+
  toggle(): this {
    this._toggle = true;
    return this;
  }

  // +----------------+
  // | Checks methods |
  // +----------------+
  true(): this {
    this._value = true;
    return this;
  }

  false(): this {
    this._value = false;
    return this;
  }

  clone(): this {
    const cloned = new BooleanValidator();

    this._copyBaseConfigTo(cloned);

    if (this._toggle !== undefined) cloned.toggle();
    if (this._value !== undefined) {
      if (this._value) cloned.true();
      else cloned.false();
    }

    return cloned as this;
  }

  protected _parse(input: any, options: ParseOptions): SurelyResult<boolean> {
    // +-----------+
    // | Normalize |
    // +-----------+
    const normalized = booleanNormalize(input, this._coerce, options.path);

    if (typeof normalized !== "boolean") {
      return utils.failure([normalized]);
    }

    let output = normalized;
    const issues: SurelyIssue[] = [];

    // +------------+
    // | Transforms |
    // +------------+
    if (this._toggle) {
      output = toggle(output);
    }

    // +---------+
    // | Checks  |
    // +---------+
    if (this._value !== undefined) {
      const issue = checkValue(output, options.path, {
        expectedValue: this._value,
      });

      if (issue) {
        if (options.abortEarly) return utils.failure([issue]);
        else issues.push(issue);
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
