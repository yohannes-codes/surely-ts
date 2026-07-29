import type { ParseOptions } from "../../core/types/parse_options.js";
import type { SurelyResult } from "../../core/types/result.js";
import { BaseValidator } from "../../core/base.js";

import {
  cloneSchema,
  makeExtendShape,
  makeMergeShape,
  makeOmitShape,
  makePartialShape,
  makePickShape,
  makeRequiredShape,
} from "./shape.js";
import type {
  ExtendShape,
  MergeShape,
  ObjectOutput,
  ObjectShape,
  OmitShape,
  PartialShape,
  PickShape,
  RequiredShape,
} from "./types.js";
import { utils } from "../../utils/utils.js";
import { SurelyIssue } from "../../core/types/issue.js";

export class ObjectValidator<T extends ObjectShape> extends BaseValidator<
  ObjectOutput<T>
> {
  _type!: ObjectOutput<T>;

  private readonly _schema: T;
  private _unknownKeys: "strip" | "fail" = "strip";

  constructor(schema: T) {
    super();
    this._schema = schema;
  }

  get schemaKeys(): (keyof T)[] {
    return Object.keys(this._schema) as (keyof T)[];
  }

  strip(): this {
    this._unknownKeys = "strip";
    return this;
  }

  unknownKeys(mode: "strip" | "fail"): this {
    this._unknownKeys = mode;
    return this;
  }

  partial(): ObjectValidator<PartialShape<T>> {
    const cloned = new ObjectValidator(makePartialShape(this._schema));
    this._copyBaseConfigTo(cloned as any);
    cloned.unknownKeys(this._unknownKeys);
    return cloned;
  }

  required(): ObjectValidator<RequiredShape<T>> {
    const cloned = new ObjectValidator(makeRequiredShape(this._schema));
    this._copyBaseConfigTo(cloned as any);
    cloned.unknownKeys(this._unknownKeys);
    return cloned as ObjectValidator<RequiredShape<T>>;
  }

  pick<const K extends readonly (keyof T)[]>(
    keys: K,
  ): ObjectValidator<PickShape<T, K[number]>> {
    const cloned = new ObjectValidator(makePickShape(this._schema, keys));
    this._copyBaseConfigTo(cloned);
    cloned.unknownKeys(this._unknownKeys);
    return cloned;
  }

  omit<const K extends readonly (keyof T)[]>(
    keys: K,
  ): ObjectValidator<OmitShape<T, K[number]>> {
    const cloned = new ObjectValidator(makeOmitShape(this._schema, keys));
    this._copyBaseConfigTo(cloned as any);
    cloned.unknownKeys(this._unknownKeys);
    return cloned;
  }

  extend<U extends ObjectShape>(shape: U): ObjectValidator<ExtendShape<T, U>> {
    const cloned = new ObjectValidator(makeExtendShape(this._schema, shape));
    this._copyBaseConfigTo(cloned as any);
    cloned.unknownKeys(this._unknownKeys);
    return cloned;
  }

  merge<U extends ObjectShape>(
    other: ObjectValidator<U>,
  ): ObjectValidator<MergeShape<T, U>> {
    const cloned = new ObjectValidator(
      makeMergeShape(this._schema, other._schema),
    );
    this._copyBaseConfigTo(cloned as any);
    cloned.unknownKeys(other._unknownKeys);
    return cloned;
  }

  clone(): this {
    const cloned = new ObjectValidator(cloneSchema(this._schema));
    this._copyBaseConfigTo(cloned);
    cloned._unknownKeys = this._unknownKeys;
    return cloned as this;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<ObjectOutput<T>> {
    const dataType = utils.getDataType(input);

    if (dataType !== "object") {
      return utils.failure([
        {
          code: "invalid_type_error",
          message: `Expected an object value, but received a ${dataType}.`,
          path: options.path,
        },
      ]);
    }

    const output = {} as ObjectOutput<T>;
    const issues: SurelyIssue[] = [];

    const extraKeys = Object.keys(input).filter((k) => !(k in this._schema));

    if (extraKeys.length > 0 && this._unknownKeys === "fail") {
      const issue: SurelyIssue = {
        code: "unrecognized_keys",
        input,
        message: `Unrecognized keys: ${extraKeys.join(", ")}.`,
        path: options.path,
      };

      if (options.abortEarly) return utils.failure([issue]);
      issues.push(issue);
    }

    for (const key in this._schema) {
      const validator = this._schema[key];

      const result = validator.parse(input[key], {
        path: utils.makePath(options.path, key),
        abortEarly: options.abortEarly,
      });

      if (!result.success) {
        if (options.abortEarly) return utils.failure(result.issues);
        issues.push(...result.issues);
      } else {
        (output as any)[key] = result.data;
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }
}
