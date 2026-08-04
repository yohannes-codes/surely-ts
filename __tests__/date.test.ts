import { describe, expect, it } from "@jest/globals";
import { DateValidator } from "../src/schemas/date/validator.js";

describe("DateValidator", () => {
  // +-----------+
  // | Normalize |
  // +-----------+
  describe("normalize (strict)", () => {
    it("accepts a valid Date", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      const result = new DateValidator().parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getTime()).toBe(d.getTime());
      }
    });

    it("returns a new Date instance (not the same reference)", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      const result = new DateValidator().parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).not.toBe(d);
      }
    });

    it("rejects an invalid Date", () => {
      expect(new DateValidator().parse(new Date("invalid")).success).toBe(
        false,
      );
    });

    it("rejects strings", () => {
      expect(new DateValidator().parse("2024-01-01").success).toBe(false);
    });

    it("rejects numbers", () => {
      expect(new DateValidator().parse(1234567890).success).toBe(false);
    });

    it("rejects null", () => {
      expect(new DateValidator().parse(null).success).toBe(false);
    });
  });

  describe("normalize (coerce)", () => {
    const v = () => new DateValidator().coerce();

    it("coerces ISO string to Date", () => {
      const result = v().parse("2024-06-15T12:00:00Z");
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T12:00:00.000Z");
      }
    });

    it("coerces timestamp number to Date", () => {
      const ts = Date.UTC(2024, 0, 1);
      const result = v().parse(ts);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCFullYear()).toBe(2024);
      }
    });

    it("rejects invalid string even with coerce", () => {
      expect(v().parse("not-a-date").success).toBe(false);
    });

    it("rejects boolean even with coerce", () => {
      expect(v().parse(true).success).toBe(false);
    });

    it("rejects object even with coerce", () => {
      expect(v().parse({}).success).toBe(false);
    });
  });

  // +------------+
  // | Transforms |
  // +------------+
  describe("offset()", () => {
    it("adds years", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator().offset({ years: 2 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCFullYear()).toBe(2026);
      }
    });

    it("adds months", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator().offset({ months: 3 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCMonth()).toBe(3); // April = month 3
      }
    });

    it("adds days", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator().offset({ days: 10 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCDate()).toBe(25);
      }
    });

    it("adds hours", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator().offset({ hours: 5 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCHours()).toBe(17);
      }
    });

    it("adds minutes", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator().offset({ minutes: 30 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCMinutes()).toBe(30);
      }
    });

    it("adds seconds", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator().offset({ seconds: 45 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCSeconds()).toBe(45);
      }
    });

    it("adds milliseconds", () => {
      const d = new Date("2024-01-15T12:00:00.000Z");
      const result = new DateValidator().offset({ milliseconds: 500 }).parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCMilliseconds()).toBe(500);
      }
    });

    it("combines multiple offsets", () => {
      const d = new Date("2024-01-15T12:00:00Z");
      const result = new DateValidator()
        .offset({ years: 1, months: 1, days: 1 })
        .parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCFullYear()).toBe(2025);
        expect(result.data.getUTCMonth()).toBe(1); // February
        expect(result.data.getUTCDate()).toBe(16);
      }
    });
  });

  describe("startOf()", () => {
    const base = new Date("2024-06-15T14:30:45.123Z");

    it("startOf('year')", () => {
      const result = new DateValidator().startOf("year").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-01-01T00:00:00.000Z");
      }
    });

    it("startOf('month')", () => {
      const result = new DateValidator().startOf("month").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-01T00:00:00.000Z");
      }
    });

    it("startOf('day')", () => {
      const result = new DateValidator().startOf("day").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T00:00:00.000Z");
      }
    });

    it("startOf('hour')", () => {
      const result = new DateValidator().startOf("hour").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T14:00:00.000Z");
      }
    });

    it("startOf('minute')", () => {
      const result = new DateValidator().startOf("minute").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T14:30:00.000Z");
      }
    });

    it("startOf('second')", () => {
      const result = new DateValidator().startOf("second").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T14:30:45.000Z");
      }
    });
  });

  describe("endOf()", () => {
    const base = new Date("2024-06-15T14:30:45.123Z");

    it("endOf('year')", () => {
      const result = new DateValidator().endOf("year").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-12-31T23:59:59.999Z");
      }
    });

    it("endOf('month')", () => {
      const result = new DateValidator().endOf("month").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        // June has 30 days
        expect(result.data.toISOString()).toBe("2024-06-30T23:59:59.999Z");
      }
    });

    it("endOf('day')", () => {
      const result = new DateValidator().endOf("day").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T23:59:59.999Z");
      }
    });

    it("endOf('hour')", () => {
      const result = new DateValidator().endOf("hour").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T14:59:59.999Z");
      }
    });

    it("endOf('minute')", () => {
      const result = new DateValidator().endOf("minute").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T14:30:59.999Z");
      }
    });

    it("endOf('second')", () => {
      const result = new DateValidator().endOf("second").parse(base);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T14:30:45.999Z");
      }
    });
  });

  describe("dateOnly()", () => {
    it("is equivalent to startOf('day')", () => {
      const d = new Date("2024-06-15T14:30:45.123Z");
      const result = new DateValidator().dateOnly().parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T00:00:00.000Z");
      }
    });
  });

  describe("boundaryMode()", () => {
    it("accepts explicit boundary mode object", () => {
      const d = new Date("2024-06-15T14:30:45.123Z");
      const result = new DateValidator()
        .boundaryMode({ kind: "startOf", unit: "day" })
        .parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T00:00:00.000Z");
      }
    });
  });

  // +--------+
  // | Checks |
  // +--------+
  describe("before()", () => {
    const boundary = new Date("2024-06-15T12:00:00Z");

    it("passes when date is before boundary (exclusive)", () => {
      const d = new Date("2024-06-14T12:00:00Z");
      expect(new DateValidator().before(boundary).parse(d).success).toBe(true);
    });

    it("fails when date equals boundary (exclusive)", () => {
      expect(new DateValidator().before(boundary).parse(boundary).success).toBe(
        false,
      );
    });

    it("fails when date is after boundary", () => {
      const d = new Date("2024-06-16T12:00:00Z");
      expect(new DateValidator().before(boundary).parse(d).success).toBe(false);
    });

    it("passes when date equals boundary (inclusive)", () => {
      expect(
        new DateValidator()
          .before(boundary, { inclusive: true })
          .parse(boundary).success,
      ).toBe(true);
    });

    it("supports boundary option for before check", () => {
      // boundary snaps compare-date to startOf day: 2024-06-15T00:00:00Z
      const d = new Date("2024-06-14T23:00:00Z");
      expect(
        new DateValidator()
          .before(boundary, { boundary: { kind: "startOf", unit: "day" } })
          .parse(d).success,
      ).toBe(true);
    });
  });

  describe("after()", () => {
    const boundary = new Date("2024-06-15T12:00:00Z");

    it("passes when date is after boundary (exclusive)", () => {
      const d = new Date("2024-06-16T12:00:00Z");
      expect(new DateValidator().after(boundary).parse(d).success).toBe(true);
    });

    it("fails when date equals boundary (exclusive)", () => {
      expect(new DateValidator().after(boundary).parse(boundary).success).toBe(
        false,
      );
    });

    it("fails when date is before boundary", () => {
      const d = new Date("2024-06-14T12:00:00Z");
      expect(new DateValidator().after(boundary).parse(d).success).toBe(false);
    });

    it("passes when date equals boundary (inclusive)", () => {
      expect(
        new DateValidator().after(boundary, { inclusive: true }).parse(boundary)
          .success,
      ).toBe(true);
    });

    it("supports boundary option for after check", () => {
      const d = new Date("2024-06-15T13:00:00Z");
      // boundary snaps to endOf day: 2024-06-15T23:59:59.999Z, so d < that → fails
      expect(
        new DateValidator()
          .after(boundary, { boundary: { kind: "endOf", unit: "day" } })
          .parse(d).success,
      ).toBe(false);
    });
  });

  describe("between()", () => {
    it("passes when date is within range", () => {
      const start = { date: new Date("2024-01-01T00:00:00Z"), inclusive: true };
      const end = { date: new Date("2024-12-31T23:59:59Z"), inclusive: true };
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().between(start, end).parse(d).success).toBe(
        true,
      );
    });

    it("fails when date is outside range", () => {
      const start = { date: new Date("2024-01-01T00:00:00Z"), inclusive: true };
      const end = { date: new Date("2024-12-31T23:59:59Z"), inclusive: true };
      const d = new Date("2025-06-15T12:00:00Z");
      expect(new DateValidator().between(start, end).parse(d).success).toBe(
        false,
      );
    });

    it("auto-swaps if start > end", () => {
      const later = { date: new Date("2024-12-31T00:00:00Z"), inclusive: true };
      const earlier = {
        date: new Date("2024-01-01T00:00:00Z"),
        inclusive: true,
      };
      const d = new Date("2024-06-15T12:00:00Z");
      // start > end, should swap internally
      expect(new DateValidator().between(later, earlier).parse(d).success).toBe(
        true,
      );
    });
  });

  describe("equals()", () => {
    it("passes when timestamps match", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().equals(d).parse(new Date(d)).success).toBe(
        true,
      );
    });

    it("fails when timestamps differ", () => {
      const d1 = new Date("2024-06-15T12:00:00Z");
      const d2 = new Date("2024-06-15T12:00:01Z");
      expect(new DateValidator().equals(d1).parse(d2).success).toBe(false);
    });

    it("supports boundary option", () => {
      const d1 = new Date("2024-06-15T14:30:00Z");
      // equals with startOf("day") transforms *d1* to 2024-06-15T00:00:00Z
      // So input must be exactly 2024-06-15T00:00:00Z to match
      const d2 = new Date("2024-06-15T00:00:00Z");
      const result = new DateValidator()
        .equals(d1, { kind: "startOf", unit: "day" })
        .parse(d2);
      expect(result.success).toBe(true);

      // A date at a different time on the same day should fail
      const d3 = new Date("2024-06-15T08:00:00Z");
      const result2 = new DateValidator()
        .equals(d1, { kind: "startOf", unit: "day" })
        .parse(d3);
      expect(result2.success).toBe(false);
    });
  });

  describe("notEquals()", () => {
    it("passes when timestamps differ", () => {
      const d1 = new Date("2024-06-15T12:00:00Z");
      const d2 = new Date("2024-06-15T12:00:01Z");
      expect(new DateValidator().notEquals(d1).parse(d2).success).toBe(true);
    });

    it("fails when timestamps match", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().notEquals(d).parse(new Date(d)).success).toBe(
        false,
      );
    });

    it("supports boundary option", () => {
      const d1 = new Date("2024-06-15T14:30:00Z");
      const d2 = new Date("2024-06-16T08:00:00Z");
      // notEquals with startOf("day") — d1 snaps to 2024-06-15, d2 snaps to 2024-06-16 → different → pass
      expect(
        new DateValidator()
          .notEquals(d1, { kind: "startOf", unit: "day" })
          .parse(d2).success,
      ).toBe(true);
    });
  });

  // +------------+
  // | Date parts |
  // +------------+
  describe("year()", () => {
    it("passes when year matches", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().year(2024).parse(d).success).toBe(true);
    });

    it("fails when year doesn't match", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().year(2025).parse(d).success).toBe(false);
    });
  });

  describe("month()", () => {
    it("passes with numeric month", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().month(6).parse(d).success).toBe(true);
    });

    it("passes with month name", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().month("June").parse(d).success).toBe(true);
    });

    it("fails when month doesn't match", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().month(5).parse(d).success).toBe(false);
    });

    it("fails with wrong month name", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().month("January").parse(d).success).toBe(false);
    });
  });

  describe("dayOfMonth()", () => {
    it("passes when day matches", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().dayOfMonth(15).parse(d).success).toBe(true);
    });

    it("fails when day doesn't match", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().dayOfMonth(16).parse(d).success).toBe(false);
    });
  });

  describe("dayOfWeek()", () => {
    // 2024-06-15 is a Saturday (ISO day 6)
    it("passes with numeric day", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().dayOfWeek(6).parse(d).success).toBe(true);
    });

    it("passes with day name", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().dayOfWeek("Saturday").parse(d).success).toBe(
        true,
      );
    });

    it("fails when day doesn't match", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().dayOfWeek(1).parse(d).success).toBe(false);
    });

    it("fails with wrong day name", () => {
      const d = new Date("2024-06-15T12:00:00Z");
      expect(new DateValidator().dayOfWeek("Monday").parse(d).success).toBe(
        false,
      );
    });

    // 2024-06-16 is a Sunday (ISO day 7)
    it("handles Sunday correctly (ISO day 7)", () => {
      const d = new Date("2024-06-16T12:00:00Z");
      expect(new DateValidator().dayOfWeek(7).parse(d).success).toBe(true);
      expect(new DateValidator().dayOfWeek("Sunday").parse(d).success).toBe(
        true,
      );
    });
  });

  describe("hour()", () => {
    it("passes when hour matches", () => {
      const d = new Date("2024-06-15T14:00:00Z");
      expect(new DateValidator().hour(14).parse(d).success).toBe(true);
    });

    it("fails when hour doesn't match", () => {
      const d = new Date("2024-06-15T14:00:00Z");
      expect(new DateValidator().hour(15).parse(d).success).toBe(false);
    });
  });

  describe("minute()", () => {
    it("passes when minute matches", () => {
      const d = new Date("2024-06-15T14:30:00Z");
      expect(new DateValidator().minute(30).parse(d).success).toBe(true);
    });

    it("fails when minute doesn't match", () => {
      const d = new Date("2024-06-15T14:30:00Z");
      expect(new DateValidator().minute(31).parse(d).success).toBe(false);
    });
  });

  describe("second()", () => {
    it("passes when second matches", () => {
      const d = new Date("2024-06-15T14:30:45Z");
      expect(new DateValidator().second(45).parse(d).success).toBe(true);
    });

    it("fails when second doesn't match", () => {
      const d = new Date("2024-06-15T14:30:45Z");
      expect(new DateValidator().second(46).parse(d).success).toBe(false);
    });
  });

  describe("millisecond()", () => {
    it("passes when millisecond matches", () => {
      const d = new Date("2024-06-15T14:30:45.123Z");
      expect(new DateValidator().millisecond(123).parse(d).success).toBe(true);
    });

    it("fails when millisecond doesn't match", () => {
      const d = new Date("2024-06-15T14:30:45.123Z");
      expect(new DateValidator().millisecond(456).parse(d).success).toBe(false);
    });
  });

  describe("parts()", () => {
    it("validates multiple parts at once", () => {
      const d = new Date("2024-12-25T10:30:00Z");
      expect(
        new DateValidator()
          .parts({ year: 2024, month: "December", dayOfMonth: 25 })
          .parse(d).success,
      ).toBe(true);
    });

    it("fails when any part doesn't match", () => {
      const d = new Date("2024-12-25T10:30:00Z");
      expect(
        new DateValidator()
          .parts({ year: 2024, month: "December", dayOfMonth: 26 })
          .parse(d).success,
      ).toBe(false);
    });

    it("merges with individual part setters", () => {
      const d = new Date("2024-12-25T10:30:00Z");
      const result = new DateValidator()
        .year(2024)
        .parts({ month: 12, dayOfMonth: 25 })
        .parse(d);
      expect(result.success).toBe(true);
    });
  });

  // +----------------------------------+
  // | offset + boundary + check combo  |
  // +----------------------------------+
  describe("offset runs before boundary, both before checks", () => {
    it("offset then startOf then check", () => {
      // 2024-06-15T14:30:00Z + offset 1 day = 2024-06-16T14:30:00Z
      // startOf("day") = 2024-06-16T00:00:00Z
      // before 2024-06-17 → passes
      const d = new Date("2024-06-15T14:30:00Z");
      const result = new DateValidator()
        .offset({ days: 1 })
        .startOf("day")
        .before(new Date("2024-06-17T00:00:00Z"))
        .parse(d);
      expect(result.success).toBe(true);
    });
  });

  // +------------+
  // | abortEarly |
  // +------------+
  describe("abortEarly", () => {
    it("returns first issue when abortEarly is true", () => {
      const v = new DateValidator()
        .after(new Date("2025-01-01T00:00:00Z"))
        .before(new Date("2020-01-01T00:00:00Z"));
      const result = v.parse(new Date("2023-06-15T00:00:00Z"), {
        path: "",
        abortEarly: true,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(1);
      }
    });

    it("returns all issues when abortEarly is false", () => {
      const v = new DateValidator()
        .after(new Date("2025-01-01T00:00:00Z"))
        .before(new Date("2020-01-01T00:00:00Z"));
      const result = v.parse(new Date("2023-06-15T00:00:00Z"), {
        path: "",
        abortEarly: false,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.issues.length).toBe(2);
      }
    });
  });

  // +-------+
  // | clone |
  // +-------+
  describe("clone()", () => {
    it("preserves offset", () => {
      const v = new DateValidator().offset({ years: 1 });
      const c = v.clone();
      const d = new Date("2024-01-01T00:00:00Z");
      const result = c.parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.getUTCFullYear()).toBe(2025);
      }
    });

    it("preserves boundary", () => {
      const v = new DateValidator().startOf("day");
      const c = v.clone();
      const d = new Date("2024-06-15T14:30:00Z");
      const result = c.parse(d);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.toISOString()).toBe("2024-06-15T00:00:00.000Z");
      }
    });

    it("preserves before check", () => {
      const v = new DateValidator().before(new Date("2024-06-15T00:00:00Z"));
      const c = v.clone();
      expect(c.parse(new Date("2024-06-14T00:00:00Z")).success).toBe(true);
      expect(c.parse(new Date("2024-06-16T00:00:00Z")).success).toBe(false);
    });

    it("preserves after check", () => {
      const v = new DateValidator().after(new Date("2024-06-15T00:00:00Z"));
      const c = v.clone();
      expect(c.parse(new Date("2024-06-16T00:00:00Z")).success).toBe(true);
      expect(c.parse(new Date("2024-06-14T00:00:00Z")).success).toBe(false);
    });

    it("preserves notEquals", () => {
      const target = new Date("2024-06-15T00:00:00Z");
      const v = new DateValidator().notEquals(target);
      const c = v.clone();
      expect(c.parse(new Date("2024-06-16T00:00:00Z")).success).toBe(true);
      expect(c.parse(new Date(target)).success).toBe(false);
    });

    it("preserves parts", () => {
      const v = new DateValidator().year(2024).month(6);
      const c = v.clone();
      expect(c.parse(new Date("2024-06-15T00:00:00Z")).success).toBe(true);
      expect(c.parse(new Date("2025-06-15T00:00:00Z")).success).toBe(false);
    });

    it("preserves coerce", () => {
      const v = new DateValidator().coerce();
      const c = v.clone();
      expect(c.parse("2024-06-15T00:00:00Z").success).toBe(true);
    });

    it("is independent from original", () => {
      const v = new DateValidator();
      const c = v.clone();
      c.year(2024);
      expect(v.parse(new Date("2025-06-15T00:00:00Z")).success).toBe(true);
      expect(c.parse(new Date("2025-06-15T00:00:00Z")).success).toBe(false);
    });
  });
});
