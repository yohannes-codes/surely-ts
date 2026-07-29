import type { SurelyResult } from "./types/result.js";
import type { SurelyIssue } from "./types/issue.js";
import type { ParseOptions } from "./types/parse_options.js";
import type { LayerType } from "./types/layer.js";
import type { BulkParseOptions } from "./types/bulk_parse_options.js";
import { utils } from "../utils/utils.js";
import { defaultParseOptions } from "../utils/default_parse_options.js";
import { defaultBulkParseOptions } from "../utils/default_bulk_parse_options.js";

export abstract class BaseValidator<T> {
  abstract _type: T;

  // This property is used to track the current layer of the validator (base, optional, nullable, optionalAndNullable).
  protected layer: LayerType = "base";

  // +-------------------+
  // | Common properties |
  // +-------------------+
  protected _coerce: boolean = false;
  protected _default?: T = undefined;
  protected _pre?: (v: any) => any = undefined;
  protected _refine?: (v: T) => SurelyResult<T>;
  protected _post?: (v: T) => any = undefined;

  constructor(layer?: LayerType) {
    if (layer) this.layer = layer;
  }

  // +--------------+
  // | base methods |
  // +--------------+

  coerce(): this {
    this._coerce = true;
    return this;
  }

  default(v: T): this {
    this._default = v;
    return this;
  }

  pre(fn: (v: any) => any): this {
    this._pre = fn;
    return this;
  }

  refine(fn: (v: T) => SurelyResult<T>): this {
    this._refine = fn;
    return this;
  }

  post(fn: (v: T) => T): this {
    this._post = fn;
    return this;
  }

  // +---------------+
  // | Clone methods |
  // +---------------+

  abstract clone(): this;

  protected _copyBaseConfigTo<V extends BaseValidator<T>>(target: V): V {
    target._coerce = this._coerce;
    target._default = this._default;
    target._pre = this._pre;
    target._refine = this._refine;
    target._post = this._post;

    return target;
  }

  // +----------------+
  // | Getter methods |
  // +----------------+

  get layerType(): LayerType {
    return this.layer;
  }

  get defaultValue(): T | undefined {
    return this._default;
  }

  // +----------------------------+
  // | Layer manipulation methods |
  // +----------------------------+

  optional(): OptionalValidator<T> {
    return new OptionalValidator(this);
  }

  nullable(): NullableValidator<T> {
    return new NullableValidator(this);
  }

  optionalAndNullable(): OptionalAndNullableValidator<T> {
    return new OptionalAndNullableValidator(this);
  }

  // +---------------+
  // | Parse methods |
  // +---------------+

  // The main parse method that users will call. It first checks for early returns (like default values or nullability) and then proceeds with the full parsing pipeline.
  parse(
    input: any,
    options: ParseOptions = defaultParseOptions,
  ): SurelyResult<T> {
    const earlyResult = this._parseEarly(input, options.path);

    if (earlyResult) return earlyResult;

    return this._parsePipeline(input, options);
  }

  // This method can be overridden by layer manipulation subclasses to handle early returns for cases like undefined (for optional) or null (for nullable) before the main parsing logic runs.
  protected _parseEarly(input: any, path: string): SurelyResult<T> | undefined {
    if (input === undefined) {
      if (this._default !== undefined) {
        return utils.success(this._default);
      } else {
        return utils.failure([
          {
            code: "missing_required_value",
            message: "Expected a real value, but received undefined.",
            path,
            input,
          },
        ]);
      }
    }

    return undefined;
  }

  // This method runs the main parsing logic, including coercion, the core parsing, refinement, and post-processing steps.
  protected _parsePipeline(input: any, options: ParseOptions): SurelyResult<T> {
    let output: any = input;

    if (this._pre) output = this._pre(output);

    const innerParsingResult = this._parse(output, options);
    if (!innerParsingResult.success) return innerParsingResult;

    output = innerParsingResult.data;

    if (this._refine) {
      const customValidationResult = this._refine(output);
      if (!customValidationResult.success) return customValidationResult;
      output = customValidationResult.data;
    }

    if (this._post) output = this._post(output);

    return utils.success(output);
  }

  // +----------------------+
  // | Bulk parsing methods |
  // +----------------------+

  parseAnArray(
    input: any,
    options: BulkParseOptions = defaultBulkParseOptions,
  ): SurelyResult<T[]> {
    if (!Array.isArray(input)) {
      return utils.failure([
        {
          code: "invalid_type",
          message: `Expected an array, but received ${typeof input}.`,
          path: options.path,
          input,
        },
      ]);
    }

    const output: T[] = [];
    const issues: SurelyIssue[] = [];

    for (let i = 0; i < input.length; i++) {
      const itemPath = utils.makePath(options.path, String(i));
      const result = this.parse(input[i], {
        path: itemPath,
        abortEarly: options.perItemAbortEarly,
      });

      if (result.success) {
        output.push(result.data);
      } else {
        if (options.abortEarly) {
          return utils.failure(result.issues);
        } else {
          issues.push(...result.issues);
        }
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }

  parseARecord<R extends Record<string, any>>(
    input: R,
    options: BulkParseOptions = defaultBulkParseOptions,
  ): SurelyResult<Record<string, T>> {
    if (!utils.isObject(input)) {
      return utils.failure([
        {
          code: "invalid_type",
          message: `Expected an object of {key: value} pairs, but received ${typeof input}.`,
          path: options.path,
          input,
        },
      ]);
    }

    const output: Record<keyof R, T> = {} as Record<keyof R, T>;
    const issues: SurelyIssue[] = [];

    for (const key in input) {
      const itemPath = utils.makePath(options.path, String(key));
      const result = this.parse(input[key], {
        path: itemPath,
        abortEarly: options.perItemAbortEarly,
      });

      if (result.success) {
        output[key] = result.data;
      } else {
        if (options.abortEarly) {
          return utils.failure(result.issues);
        } else {
          issues.push(...result.issues);
        }
      }
    }

    return issues.length > 0 ? utils.failure(issues) : utils.success(output);
  }

  // This is the core parsing method that each specific validator will implement to define how to parse and validate its specific type of data. It should return a SurelyResult indicating success or failure of the parsing operation.
  protected abstract _parse(input: any, options: ParseOptions): SurelyResult<T>;
}

export class OptionalValidator<T> extends BaseValidator<T | undefined> {
  _type!: T | undefined;

  private _inner: BaseValidator<T>;

  constructor(inner: BaseValidator<T>) {
    super("optional");
    this._inner = inner;
  }

  // +------------------------------------+
  // | Mapping Methods to Inner Validator |
  // +------------------------------------+
  coerce(): this {
    this._inner.coerce();
    return this;
  }

  default(v: T): this {
    this._inner.default(v);
    return this;
  }

  pre(fn: (v: any) => any): this {
    this._inner.pre(fn);
    return this;
  }

  refine(fn: (v: T) => SurelyResult<T>): this {
    this._inner.refine(fn);
    return this;
  }

  post(fn: (v: T) => T): this {
    this._inner.post(fn);
    return this;
  }

  get defaultValue(): T | undefined {
    return this._inner.defaultValue;
  }

  // +-----------------------+
  // | Clone method override |
  // +-----------------------+

  clone(): this {
    const cloned = new OptionalValidator(this._inner.clone());

    this._copyBaseConfigTo(cloned);

    return cloned as this;
  }

  cloneInner(): BaseValidator<T> {
    return this._inner.clone();
  }

  // +------------------------------+
  // | Layer manipulation overrides |
  // +------------------------------+

  optional(): never {
    throw new Error("Cannot call optional() on an already optional validator.");
  }

  nullable(): never {
    throw new Error("Cannot call nullable() on an already optional validator.");
  }

  optionalAndNullable(): never {
    throw new Error(
      "Cannot call optionalAndNullable() on an already optional validator.",
    );
  }

  // +------------------------+
  // | Parse method overrides |
  // +------------------------+
  _parseEarly(input: any): SurelyResult<T | undefined> | undefined {
    if (input === undefined) {
      const d = this._inner.defaultValue;
      return d !== undefined ? utils.success(d) : utils.success(undefined);
    }

    return undefined;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<T | undefined> {
    return this._inner.parse(input, options) as SurelyResult<T | undefined>;
  }
}

export class NullableValidator<T> extends BaseValidator<T | null> {
  _type!: T | null;

  private _inner: BaseValidator<T>;

  constructor(inner: BaseValidator<T>) {
    super("nullable");
    this._inner = inner;
  }

  // +------------------------------------+
  // | Mapping Methods to Inner Validator |
  // +------------------------------------+
  coerce(): this {
    this._inner.coerce();
    return this;
  }

  default(v: T): this {
    this._inner.default(v);
    return this;
  }

  pre(fn: (v: any) => any): this {
    this._inner.pre(fn);
    return this;
  }

  refine(fn: (v: T) => SurelyResult<T>): this {
    this._inner.refine(fn);
    return this;
  }

  post(fn: (v: T) => T): this {
    this._inner.post(fn);
    return this;
  }

  get defaultValue(): T | null | undefined {
    return this._inner.defaultValue;
  }

  // +-----------------------+
  // | Clone method override |
  // +-----------------------+

  clone(): this {
    const cloned = new NullableValidator(this._inner.clone());

    this._copyBaseConfigTo(cloned);

    return cloned as this;
  }

  cloneInner(): BaseValidator<T> {
    return this._inner.clone();
  }

  // +------------------------------+
  // | Layer manipulation overrides |
  // +------------------------------+

  optional(): never {
    throw new Error("Cannot call optional() on an already optional validator.");
  }

  nullable(): never {
    throw new Error("Cannot call nullable() on an already optional validator.");
  }

  optionalAndNullable(): never {
    throw new Error(
      "Cannot call optionalAndNullable() on an already optional validator.",
    );
  }

  // +------------------------+
  // | Parse method overrides |
  // +------------------------+
  _parseEarly(input: any): SurelyResult<T | null> | undefined {
    if (input === null) {
      return utils.success(null);
    }

    return undefined;
  }

  protected _parse(input: any, options: ParseOptions): SurelyResult<T | null> {
    return this._inner.parse(input, options) as SurelyResult<T | null>;
  }
}

export class OptionalAndNullableValidator<T> extends BaseValidator<
  T | null | undefined
> {
  _type!: T | null | undefined;

  private _inner: BaseValidator<T>;

  constructor(inner: BaseValidator<T>) {
    super("optionalAndNullable");
    this._inner = inner;
  }

  // +------------------------------------+
  // | Mapping Methods to Inner Validator |
  // +------------------------------------+
  coerce(): this {
    this._inner.coerce();
    return this;
  }

  default(v: T): this {
    this._inner.default(v);
    return this;
  }

  pre(fn: (v: any) => any): this {
    this._inner.pre(fn);
    return this;
  }

  refine(fn: (v: T) => SurelyResult<T>): this {
    this._inner.refine(fn);
    return this;
  }

  post(fn: (v: T) => T): this {
    this._inner.post(fn);
    return this;
  }

  get defaultValue(): T | null | undefined {
    return this._inner.defaultValue;
  }

  // +-----------------------+
  // | Clone method override |
  // +-----------------------+

  clone(): this {
    const cloned = new OptionalAndNullableValidator(this._inner.clone());

    this._copyBaseConfigTo(cloned);

    return cloned as this;
  }

  cloneInner(): BaseValidator<T> {
    return this._inner.clone();
  }

  // +------------------------------+
  // | Layer manipulation overrides |
  // +------------------------------+

  optional(): never {
    throw new Error("Cannot call optional() on an already optional validator.");
  }

  nullable(): never {
    throw new Error("Cannot call nullable() on an already optional validator.");
  }

  optionalAndNullable(): never {
    throw new Error(
      "Cannot call optionalAndNullable() on an already optional validator.",
    );
  }

  // +------------------------+
  // | Parse method overrides |
  // +------------------------+
  _parseEarly(input: any): SurelyResult<T | null | undefined> | undefined {
    if (input === null) {
      return utils.success(null);
    } else if (input === undefined) {
      const d = this._inner.defaultValue;
      return d !== undefined ? utils.success(d) : utils.success(undefined);
    }

    return undefined;
  }

  protected _parse(
    input: any,
    options: ParseOptions,
  ): SurelyResult<T | null | undefined> {
    return this._inner.parse(input, options) as SurelyResult<
      T | null | undefined
    >;
  }
}
