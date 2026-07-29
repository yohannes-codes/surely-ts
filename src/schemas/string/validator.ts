import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { stringNormalize } from "./normalize.js";
import { casing, prefix, replace, suffix, trim } from "./transforms.js";
import {
  checkMinLength,
  checkMaxLength,
  checkLength,
  checkEnum,
  checkRegex,
  checkContains,
  checkStartsWith,
  checkEndsWith,
  checkPattern,
} from "./checks/index.js";
import type { StringPatternType } from "./types.js";
import { utils } from "../../utils/utils.js";

export class StringValidator extends BaseValidator<string> {
  _type!: string;

  // +----------------------+
  // | Transform properties |
  // +----------------------+
  private _trim?: boolean = undefined;
  private _casing?: "upper" | "lower" = undefined;
  private _prefix?: string = undefined;
  private _suffix?: string = undefined;
  private _replace: [string | RegExp, string][] = [];

  // +-------------------+
  // | Checks properties |
  // +-------------------+
  private _minLength?: number = undefined;
  private _maxLength?: number = undefined;
  private _length?: number = undefined;
  private _enum?: string[] = undefined;
  private _regex?: RegExp = undefined;
  private _contains?: string = undefined;
  private _startsWith?: string = undefined;
  private _endsWith?: string = undefined;
  private _pattern?: StringPatternType = undefined;

  constructor() {
    super();
  }

  // +--------------------+
  // | Transforms methods |
  // +--------------------+
  trim(): this {
    this._trim = true;
    return this;
  }

  toUpperCase(): this {
    this._casing = "upper";
    return this;
  }

  toLowerCase(): this {
    this._casing = "lower";
    return this;
  }

  casingMode(mode: "upper" | "lower"): this {
    this._casing = mode;
    return this;
  }

  prefix(value: string): this {
    this._prefix = value;
    return this;
  }

  suffix(value: string): this {
    this._suffix = value;
    return this;
  }

  replace(search: string | RegExp, replacement: string): this {
    this._replace.push([search, replacement]);
    return this;
  }

  // +----------------+
  // | Checks methods |
  // +----------------+
  minLength(value: number): this {
    this._minLength = value;
    return this;
  }

  maxLength(value: number): this {
    this._maxLength = value;
    return this;
  }

  length(value: number): this {
    this._length = value;
    return this;
  }

  enum(values: string[]): this {
    this._enum = values;
    return this;
  }

  regex(pattern: RegExp): this {
    this._regex = pattern;
    return this;
  }

  contains(value: string): this {
    this._contains = value;
    return this;
  }

  startsWith(value: string): this {
    this._startsWith = value;
    return this;
  }

  endsWith(value: string): this {
    this._endsWith = value;
    return this;
  }

  format(pattern: StringPatternType): this {
    this._pattern = pattern;
    return this;
  }

  clone(): this {
    const cloned = new StringValidator();

    this._copyBaseConfigTo(cloned);

    if (this._trim) cloned.trim();
    if (this._casing) cloned.casingMode(this._casing);
    if (this._prefix) cloned.prefix(this._prefix);
    if (this._suffix) cloned.suffix(this._suffix);
    if (this._replace.length > 0) {
      for (const [search, replacement] of this._replace) {
        cloned.replace(search, replacement);
      }
    }
    if (this._minLength !== undefined) cloned.minLength(this._minLength);
    if (this._maxLength !== undefined) cloned.maxLength(this._maxLength);
    if (this._length !== undefined) cloned.length(this._length);
    if (this._enum !== undefined) cloned.enum(this._enum);
    if (this._regex !== undefined) cloned.regex(this._regex);
    if (this._contains !== undefined) cloned.contains(this._contains);
    if (this._startsWith !== undefined) cloned.startsWith(this._startsWith);
    if (this._endsWith !== undefined) cloned.endsWith(this._endsWith);
    if (this._pattern !== undefined) cloned.format(this._pattern);

    return cloned as this;
  }

  protected _parse(input: any, options: ParseOptions): SurelyResult<string> {
    // +-----------+
    // | Normalize |
    // +-----------+
    const normalized = stringNormalize(input, this._coerce, options.path);

    if (typeof normalized !== "string") {
      return utils.failure([normalized]);
    }

    let output = normalized;
    const issues: SurelyIssue[] = [];

    // +------------+
    // | Transforms |
    // +------------+
    if (this._trim) {
      output = trim(output);
    }

    if (this._casing) {
      output = casing(output, { mode: this._casing });
    }

    if (this._prefix) {
      output = prefix(output, { prefix: this._prefix });
    }

    if (this._suffix) {
      output = suffix(output, { suffix: this._suffix });
    }

    if (this._replace.length > 0) {
      output = replace(output, { replace: this._replace });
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

    if (this._enum !== undefined) {
      const enumIssue = checkEnum(output, options.path, {
        enum: this._enum,
      });

      if (enumIssue) {
        if (options.abortEarly) return utils.failure([enumIssue]);
        else issues.push(enumIssue);
      }
    }

    if (this._regex !== undefined) {
      const regexIssue = checkRegex(output, options.path, {
        pattern: this._regex,
      });

      if (regexIssue) {
        if (options.abortEarly) return utils.failure([regexIssue]);
        else issues.push(regexIssue);
      }
    }

    if (this._contains !== undefined) {
      const containsIssue = checkContains(output, options.path, {
        substring: this._contains,
      });

      if (containsIssue) {
        if (options.abortEarly) return utils.failure([containsIssue]);
        else issues.push(containsIssue);
      }
    }

    if (this._startsWith !== undefined) {
      const startsWithIssue = checkStartsWith(output, options.path, {
        startingString: this._startsWith,
      });

      if (startsWithIssue) {
        if (options.abortEarly) return utils.failure([startsWithIssue]);
        else issues.push(startsWithIssue);
      }
    }

    if (this._endsWith !== undefined) {
      const endsWithIssue = checkEndsWith(output, options.path, {
        endingString: this._endsWith,
      });

      if (endsWithIssue) {
        if (options.abortEarly) return utils.failure([endsWithIssue]);
        else issues.push(endsWithIssue);
      }
    }

    if (this._pattern !== undefined) {
      const patternIssue = checkPattern(output, options.path, {
        pattern: this._pattern,
      });

      if (patternIssue) {
        if (options.abortEarly) return utils.failure([patternIssue]);
        else issues.push(patternIssue);
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
