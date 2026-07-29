import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyIssue } from "../../core/types/issue.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";
import { dateNormalize } from "./normalize.js";
import { applyBoundary, shift } from "./transforms.js";
import {
  checkBefore,
  checkAfter,
  checkNotEqualTo,
  checkParts,
} from "./checks/index.js";
import type {
  DateOffset,
  DateBoundaryMode,
  DateBoundaryUnit,
  DateBoundary,
  DateBoundaryOptions,
  MonthInput,
  DateParts,
  DayOfMonthValue,
  DayOfWeekInput,
  HourValue,
  MinuteValue,
  SecondValue,
} from "./types.js";
import { utils } from "../../utils/utils.js";

export class DateValidator extends BaseValidator<Date> {
  _type!: Date;

  // +----------------------+
  // | Transform properties |
  // +----------------------+
  private _offset?: DateOffset;
  private _boundary?: DateBoundaryMode;

  // +-------------------+
  // | Checks properties |
  // +-------------------+
  private _before?: DateBoundary;
  private _after?: DateBoundary;
  private _notThisDate?: { date: Date; boundary?: DateBoundaryMode };
  private _parts: DateParts = {};

  constructor() {
    super();
  }

  // +--------------------+
  // | Transform methods  |
  // +--------------------+
  offset(offset: DateOffset): this {
    this._offset = { ...offset };
    return this;
  }

  startOf(unit: DateBoundaryUnit): this {
    this._boundary = { kind: "startOf", unit };
    return this;
  }

  endOf(unit: DateBoundaryUnit): this {
    this._boundary = { kind: "endOf", unit };
    return this;
  }

  dateOnly(): this {
    return this.startOf("day");
  }

  boundaryMode(mode: DateBoundaryMode): this {
    this._boundary = mode;
    return this;
  }

  // +----------------+
  // | Check methods  |
  // +----------------+
  before(date: Date, options?: DateBoundaryOptions): this {
    this._before = {
      date: new Date(date),
      inclusive: options?.inclusive ?? false,
      boundary: options?.boundary,
    };
    return this;
  }

  after(date: Date, options?: DateBoundaryOptions): this {
    this._after = {
      date: new Date(date),
      inclusive: options?.inclusive ?? false,
      boundary: options?.boundary,
    };
    return this;
  }

  between(start: DateBoundary, end: DateBoundary): this {
    const [lower, upper] =
      start.date.getTime() <= end.date.getTime() ? [start, end] : [end, start];

    this.after(lower.date, {
      inclusive: lower.inclusive ?? false,
      boundary: lower.boundary,
    });

    this.before(upper.date, {
      inclusive: upper.inclusive ?? false,
      boundary: upper.boundary,
    });

    return this;
  }

  equals(date: Date, options?: DateBoundaryMode): this {
    this.after(date, { inclusive: true, boundary: options });
    this.before(date, { inclusive: true, boundary: options });
    return this;
  }

  notEquals(date: Date, options?: DateBoundaryMode): this {
    this._notThisDate = { date: new Date(date), boundary: options };
    return this;
  }

  year(year: number): this {
    this._parts.year = year;
    return this;
  }

  month(month: MonthInput): this {
    this._parts.month = month;
    return this;
  }

  dayOfMonth(day: DayOfMonthValue): this {
    this._parts.dayOfMonth = day;
    return this;
  }

  dayOfWeek(day: DayOfWeekInput): this {
    this._parts.dayOfWeek = day;
    return this;
  }

  hour(hour: HourValue): this {
    this._parts.hour = hour;
    return this;
  }

  minute(minute: MinuteValue): this {
    this._parts.minute = minute;
    return this;
  }

  second(second: SecondValue): this {
    this._parts.second = second;
    return this;
  }

  millisecond(millisecond: number): this {
    this._parts.millisecond = millisecond;
    return this;
  }

  parts(parts: Partial<DateParts>): this {
    this._parts = { ...this._parts, ...parts };
    return this;
  }

  clone(): this {
    const cloned = new DateValidator();

    this._copyBaseConfigTo(cloned);

    if (this._offset) cloned.offset(this._offset);
    if (this._boundary) cloned.boundaryMode(this._boundary);
    if (this._before)
      cloned.before(this._before.date, {
        inclusive: this._before.inclusive,
        boundary: this._before.boundary,
      });
    if (this._after)
      cloned.after(this._after.date, {
        inclusive: this._after.inclusive,
        boundary: this._after.boundary,
      });
    if (this._notThisDate)
      cloned.notEquals(this._notThisDate.date, this._notThisDate.boundary);
    if (Object.keys(this._parts).length > 0) cloned.parts(this._parts);

    return cloned as this;
  }

  protected _parse(input: any, options: ParseOptions): SurelyResult<Date> {
    // +-----------+
    // | Normalize |
    // +-----------+
    const normalized = dateNormalize(input, this._coerce, options.path);

    if (!(normalized instanceof Date)) {
      return utils.failure([normalized]);
    }

    let output = normalized;
    const issues: SurelyIssue[] = [];

    // +------------+
    // | Transforms |
    // +------------+
    if (this._offset) {
      output = shift(output, { offset: this._offset });
    }

    if (this._boundary) {
      output = applyBoundary(output, { boundary: this._boundary });
    }

    // +---------+
    // | Checks  |
    // +---------+
    if (this._before) {
      const beforeIssue = checkBefore(output, options.path, {
        before: this._before,
      });

      if (beforeIssue) {
        if (options.abortEarly) return utils.failure([beforeIssue]);
        else issues.push(beforeIssue);
      }
    }

    if (this._after) {
      const afterIssue = checkAfter(output, options.path, {
        after: this._after,
      });

      if (afterIssue) {
        if (options.abortEarly) return utils.failure([afterIssue]);
        else issues.push(afterIssue);
      }
    }

    if (this._notThisDate) {
      const notEqualToIssue = checkNotEqualTo(output, options.path, {
        notEqualTo: this._notThisDate,
      });

      if (notEqualToIssue) {
        if (options.abortEarly) return utils.failure([notEqualToIssue]);
        else issues.push(notEqualToIssue);
      }
    }

    if (Object.keys(this._parts).length > 0) {
      const partsIssue = checkParts(output, options.path, {
        parts: this._parts,
      });

      if (partsIssue) {
        if (options.abortEarly) return utils.failure([partsIssue]);
        else issues.push(partsIssue);
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
