import type { CheckType } from "../../../core/types/check.js";
import type { SurelyIssue } from "../../../core/types/issue.js";
import {
  dayOfWeekInputToActualValue,
  dayOfWeekActualValueToName,
  monthActualValueToName,
  monthInputToActualValue,
} from "../date_parts_mapper.js";
import type { DateParts, DayOfWeekValue, MonthValue } from "../types.js";

type Mismatch = {
  part: keyof DateParts;
  expectedValue: string | number;
  receivedValue: string | number;
};

const partLabel: Record<keyof DateParts, string> = {
  year: "year",
  month: "month",
  dayOfMonth: "day of month",
  dayOfWeek: "day of week",
  hour: "hour",
  minute: "minute",
  second: "second",
  millisecond: "millisecond",
};

const getUtcIsoDayOfWeek = (date: Date): number => {
  const day = date.getUTCDay();
  return day === 0 ? 7 : day;
};

const buildMessage = (mismatches: Mismatch[]): string => {
  const [expected, actual] = mismatches.reduce(
    (acc, { part, expectedValue, receivedValue }) => {
      acc[0].push(`${partLabel[part]} to be ${expectedValue}`);
      acc[1].push(`${partLabel[part]} was ${receivedValue}`);
      return acc;
    },
    [[], []] as [string[], string[]],
  );

  return `Expected the following date parts ${expected.join(" and ")}, but received a date where ${actual.join(" and ")}.`;
};

export const checkParts: CheckType<Date> = (
  input: Date,
  path: string,
  options: { parts: DateParts },
): SurelyIssue | null => {
  const {
    year,
    month,
    dayOfMonth,
    dayOfWeek,
    hour,
    minute,
    second,
    millisecond,
  } = options.parts;

  const mismatches: Mismatch[] = [];

  const actualYear = input.getUTCFullYear();
  if (year !== undefined && actualYear !== year) {
    mismatches.push({
      part: "year",
      expectedValue: year,
      receivedValue: actualYear,
    });
  }

  const actualMonth = input.getUTCMonth() + 1;
  if (month !== undefined) {
    const expectedMonth = monthInputToActualValue[month];
    if (actualMonth !== expectedMonth) {
      mismatches.push({
        part: "month",
        expectedValue: month,
        receivedValue:
          typeof month === "number"
            ? actualMonth
            : monthActualValueToName[actualMonth as MonthValue],
      });
    }
  }

  const actualDayOfMonth = input.getUTCDate();
  if (dayOfMonth !== undefined && actualDayOfMonth !== dayOfMonth) {
    mismatches.push({
      part: "dayOfMonth",
      expectedValue: dayOfMonth,
      receivedValue: actualDayOfMonth,
    });
  }

  const actualDayOfWeek = getUtcIsoDayOfWeek(input);
  if (dayOfWeek !== undefined) {
    const expectedDayOfWeek = dayOfWeekInputToActualValue[dayOfWeek];
    if (actualDayOfWeek !== expectedDayOfWeek) {
      mismatches.push({
        part: "dayOfWeek",
        expectedValue: dayOfWeek,
        receivedValue:
          typeof dayOfWeek === "number"
            ? actualDayOfWeek
            : dayOfWeekActualValueToName[actualDayOfWeek as DayOfWeekValue],
      });
    }
  }

  const actualHour = input.getUTCHours();
  if (hour !== undefined && actualHour !== hour) {
    mismatches.push({
      part: "hour",
      expectedValue: hour,
      receivedValue: actualHour,
    });
  }

  const actualMinute = input.getUTCMinutes();
  if (minute !== undefined && actualMinute !== minute) {
    mismatches.push({
      part: "minute",
      expectedValue: minute,
      receivedValue: actualMinute,
    });
  }

  const actualSecond = input.getUTCSeconds();
  if (second !== undefined && actualSecond !== second) {
    mismatches.push({
      part: "second",
      expectedValue: second,
      receivedValue: actualSecond,
    });
  }

  const actualMillisecond = input.getUTCMilliseconds();
  if (millisecond !== undefined && actualMillisecond !== millisecond) {
    mismatches.push({
      part: "millisecond",
      expectedValue: millisecond,
      receivedValue: actualMillisecond,
    });
  }

  if (mismatches.length === 0) return null;

  return {
    code: "invalid_date_parts",
    path,
    message: buildMessage(mismatches),
    input,
  };
};
