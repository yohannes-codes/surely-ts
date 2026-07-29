import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { numberNormalize } from "./normalize.js";
import { clamp, round } from "./transforms.js";
import {
  checkUpperBound,
  checkLowerBound,
  checkEqualTo,
  checkOneOf,
  checkNotEqualTo,
  checkNotOneOf,
  checkNumberSign,
  checkNumberKind,
  checkNumberParity,
  checkMultipleOf,
} from "./checks/index.js";
import { utils } from "../../utils/utils.js";

export class NumberValidator extends BaseValidator<number> {
  public _type!: number;

  // +----------------------+
  // | Transform properties |
  // +----------------------+
  private _roundMode?: "round" | "floor" | "ceil" = undefined;
  private _clamp: { min?: number; max?: number } = {
    min: undefined,
    max: undefined,
  };

  // +-------------------+
  // | Checks properties |
  // +-------------------+
  private _max?: number;
  private _maxInclusive?: boolean;
  private _min?: number;
  private _minInclusive?: boolean;
  private _equals?: number;
  private _oneOf: number[] = [];
  private _notEquals?: number;
  private _notOneOf: number[] = [];
  private _sign?: "positive" | "negative" = undefined;
  private _kind?: "integer" | "float" = undefined;
  private _parity?: "even" | "odd" = undefined;
  private _multipleOf?: number = undefined;

  constructor() {
    super();
  }

  // +--------------------+
  // | Transforms methods |
  // +--------------------+
  round(): this {
    this._roundMode = "round";
    return this;
  }

  ceil(): this {
    this._roundMode = "ceil";
    return this;
  }

  floor(): this {
    this._roundMode = "floor";
    return this;
  }

  roundMode(mode: "round" | "floor" | "ceil"): this {
    this._roundMode = mode;
    return this;
  }

  clamp(min: number, max: number): this {
    if (min > max) {
      throw new Error(
        `Cannot call .clamp(${min}, ${max}) because min cannot be greater than max & [${min}] is greater than [${max}]`,
      );
    }

    this._clamp.min = min;
    this._clamp.max = max;
    return this;
  }

  clampMin(min: number): this {
    this._clamp.min = min;
    return this;
  }

  clampMax(max: number): this {
    this._clamp.max = max;
    return this;
  }

  // +----------------+
  // | Checks methods |
  // +----------------+
  lt(exclusiveMax: number): this {
    this._max = exclusiveMax;
    this._maxInclusive = false;
    return this;
  }

  lte(inclusiveMax: number): this {
    this._max = inclusiveMax;
    this._maxInclusive = true;
    return this;
  }

  gt(exclusiveMin: number): this {
    this._min = exclusiveMin;
    this._minInclusive = false;
    return this;
  }

  gte(inclusiveMin: number): this {
    this._min = inclusiveMin;
    this._minInclusive = true;
    return this;
  }

  eq(value: number): this {
    this._equals = value;
    return this;
  }

  oneOf(values: number[]): this {
    this._oneOf.push(...values);
    return this;
  }

  ne(value: number): this {
    this._notEquals = value;
    return this;
  }

  notOneOf(values: number[]): this {
    this._notOneOf.push(...values);
    return this;
  }

  positive(): this {
    this._sign = "positive";
    return this;
  }

  negative(): this {
    this._sign = "negative";
    return this;
  }

  sign(sign: "positive" | "negative"): this {
    this._sign = sign;
    return this;
  }

  int(): this {
    this._kind = "integer";
    return this;
  }

  float(): this {
    this._kind = "float";
    return this;
  }

  kind(kind: "integer" | "float"): this {
    this._kind = kind;
    return this;
  }

  odd(): this {
    this._parity = "odd";
    return this;
  }

  even(): this {
    this._parity = "even";
    return this;
  }

  parity(parity: "even" | "odd"): this {
    this._parity = parity;
    return this;
  }

  multipleOf(factor: number): this {
    if (factor === 0) {
      throw new Error(
        `Cannot call .multipleOf(0) because factor cannot be zero.`,
      );
    } else if (!Number.isFinite(factor)) {
      throw new Error(
        `Cannot call .multipleOf(${factor}) because factor must be a finite number.`,
      );
    }

    this._multipleOf = factor;
    return this;
  }

  clone(): this {
    const cloned = new NumberValidator();

    this._copyBaseConfigTo(cloned);

    if (this._roundMode) cloned.roundMode(this._roundMode);
    if (this._clamp.min !== undefined) cloned.clampMin(this._clamp.min);
    if (this._clamp.max !== undefined) cloned.clampMax(this._clamp.max);

    if (this._max !== undefined) {
      if (this._maxInclusive) cloned.lte(this._max);
      else cloned.lt(this._max);
    }
    if (this._min !== undefined) {
      if (this._minInclusive) cloned.gte(this._min);
      else cloned.gt(this._min);
    }
    if (this._equals !== undefined) cloned.eq(this._equals);
    if (this._oneOf.length > 0) cloned.oneOf(this._oneOf);
    if (this._notEquals !== undefined) cloned.ne(this._notEquals);
    if (this._notOneOf.length > 0) cloned.notOneOf(this._notOneOf);
    if (this._sign !== undefined) cloned.sign(this._sign);
    if (this._kind !== undefined) cloned.kind(this._kind);
    if (this._parity !== undefined) cloned.parity(this._parity);
    if (this._multipleOf !== undefined) cloned.multipleOf(this._multipleOf);

    return cloned as unknown as this;
  }

  protected _parse(input: any, options: ParseOptions): SurelyResult<number> {
    // +-----------+
    // | Normalize |
    // +-----------+
    const normalized = numberNormalize(input, this._coerce, options.path);

    if (typeof normalized !== "number") {
      return utils.failure([normalized]);
    }

    let output = normalized;
    const issues: SurelyIssue[] = [];

    // +------------+
    // | Transforms |
    // +------------+
    if (this._roundMode) {
      output = round(output, {
        mode: this._roundMode,
      });
    }

    if (this._clamp.min !== undefined || this._clamp.max !== undefined) {
      output = clamp(output, {
        min: this._clamp.min,
        max: this._clamp.max,
      });
    }

    // +---------+
    // | Checks  |
    // +---------+
    if (this._max !== undefined) {
      const maxIssue = checkUpperBound(output, options.path, {
        max: this._max,
        inclusive: this._maxInclusive,
      });

      if (maxIssue) {
        if (options.abortEarly) return utils.failure([maxIssue]);
        else issues.push(maxIssue);
      }
    }

    if (this._min !== undefined) {
      const minIssue = checkLowerBound(output, options.path, {
        min: this._min,
        inclusive: this._minInclusive,
      });

      if (minIssue) {
        if (options.abortEarly) return utils.failure([minIssue]);
        else issues.push(minIssue);
      }
    }

    if (this._equals !== undefined) {
      const eqIssue = checkEqualTo(output, options.path, {
        value: this._equals,
      });

      if (eqIssue) {
        if (options.abortEarly) return utils.failure([eqIssue]);
        else issues.push(eqIssue);
      }
    }

    if (this._oneOf.length > 0) {
      const oneOfIssue = checkOneOf(output, options.path, {
        values: this._oneOf,
      });

      if (oneOfIssue) {
        if (options.abortEarly) return utils.failure([oneOfIssue]);
        else issues.push(oneOfIssue);
      }
    }

    if (this._notEquals !== undefined) {
      const neIssue = checkNotEqualTo(output, options.path, {
        value: this._notEquals,
      });

      if (neIssue) {
        if (options.abortEarly) return utils.failure([neIssue]);
        else issues.push(neIssue);
      }
    }

    if (this._notOneOf.length > 0) {
      const notOneOfIssue = checkNotOneOf(output, options.path, {
        values: this._notOneOf,
      });

      if (notOneOfIssue) {
        if (options.abortEarly) return utils.failure([notOneOfIssue]);
        else issues.push(notOneOfIssue);
      }
    }

    if (this._sign !== undefined) {
      const signIssue = checkNumberSign(output, options.path, {
        sign: this._sign,
      });

      if (signIssue) {
        if (options.abortEarly) return utils.failure([signIssue]);
        else issues.push(signIssue);
      }
    }

    if (this._kind !== undefined) {
      const kindIssue = checkNumberKind(output, options.path, {
        kind: this._kind,
      });

      if (kindIssue) {
        if (options.abortEarly) return utils.failure([kindIssue]);
        else issues.push(kindIssue);
      }
    }

    if (this._parity !== undefined) {
      const parityIssue = checkNumberParity(output, options.path, {
        parity: this._parity,
      });

      if (parityIssue) {
        if (options.abortEarly) return utils.failure([parityIssue]);
        else issues.push(parityIssue);
      }
    }

    if (this._multipleOf !== undefined) {
      const multipleOfIssue = checkMultipleOf(output, options.path, {
        factor: this._multipleOf,
      });

      if (multipleOfIssue) {
        if (options.abortEarly) return utils.failure([multipleOfIssue]);
        else issues.push(multipleOfIssue);
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
