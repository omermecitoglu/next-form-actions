import { type $ZodType, safeParse } from "zod/v4/core";

type LooseDef = {
  type: string,
  innerType?: $ZodType,
  in?: $ZodType,
  element?: $ZodType,
  options?: $ZodType[],
  getter?: () => $ZodType,
  format?: string,
  checks?: { _zod: { def: { check?: string } } }[],
};

type Unwrapped = {
  /** The innermost schema, which decides the value's type. */
  schema: $ZodType,
  /** Whether a nullable wrapper was passed on the way. */
  nullable: boolean,
};

/**
 * Strips wrappers (optional, default, pipe, ...) to find the schema that decides the value's type.
 * @param schema - The schema of a single field.
 * @param nullable - Whether a nullable wrapper was already passed.
 * @returns The innermost schema, and whether the field accepts null.
 */
function unwrap(schema: $ZodType, nullable = false): Unwrapped {
  const def = schema._zod.def as LooseDef;
  switch (def.type) {
    case "nullable":
      return def.innerType ? unwrap(def.innerType, true) : { schema, nullable: true };
    case "optional":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
      return def.innerType ? unwrap(def.innerType, nullable) : { schema, nullable };
    case "pipe":
      return def.in ? unwrap(def.in, nullable) : { schema, nullable };
    case "lazy":
      return def.getter ? unwrap(def.getter(), nullable) : { schema, nullable };
    case "union": {
      if (!def.options) return { schema, nullable };
      const nonNull = def.options.filter(option => (option._zod.def as LooseDef).type !== "null");
      const hasNull = nonNull.length < def.options.length;
      if (hasNull && nonNull.length === 1) {
        return unwrap(nonNull[0] as $ZodType, true);
      }
      return { schema, nullable: nullable || hasNull };
    }
    default:
      return { schema, nullable };
  }
}

/**
 * Tells whether an empty string can't be a real value of the schema, so an empty input means "no value".
 * Plain strings keep "": it is a real string value. Strings with a format (email, ISO date, ...) count as empty only
 * if "" fails the schema.
 * @param schema - The innermost schema of the field.
 * @returns Whether "" should become null or undefined.
 */
function isEmptyMeaningless(schema: $ZodType): boolean {
  const def = schema._zod.def as LooseDef;
  switch (def.type) {
    case "number":
    case "bigint":
    case "boolean":
    case "date":
      return true;
    case "enum":
    case "literal":
      return !schema._zod.values?.has("");
    case "string": {
      const hasFormat = def.format !== undefined || !!def.checks?.some(check => check._zod.def.check === "string_format");
      if (!hasFormat) return false;
      try {
        return !safeParse(schema, "").success;
      } catch {
        // async refinements can't run here; leave the value to the schema
        return false;
      }
    }
    case "union": {
      if (!def.options?.length) return false;
      const nonNull = def.options.filter(option => (option._zod.def as LooseDef).type !== "null");
      return nonNull.length > 0 && nonNull.every(option => isEmptyMeaningless(unwrap(option).schema));
    }
    default:
      return false;
  }
}

// a plain decimal number, like "12", "-0.5", ".5", "1e3"; surrounding whitespace is allowed
const DECIMAL = /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*$/i;

/**
 * Reads a whole string as a decimal number. Partial numbers ("12abc"), other notations ("0x10", "Infinity") and
 * localized decimals ("1,5") are left as they are, so the schema can report them.
 * @param value - The raw form value.
 * @returns The number, or the original string.
 */
function parseDecimal(value: string): number | string {
  return DECIMAL.test(value) ? Number(value) : value;
}

/**
 * Converts a single form value to the type its schema expects. Values that can't be converted are left as they are,
 * so the schema can report them. An empty string becomes null (nullable fields) or undefined when the field's type
 * can't hold "".
 * @param schema - The schema of the field.
 * @param value - The raw form value.
 * @returns The converted value.
 */
function coerceValue(schema: $ZodType, value: unknown): unknown {
  const inner = unwrap(schema);
  const def = inner.schema._zod.def as LooseDef;
  if (def.type === "array") {
    if (value === undefined) return value;
    const items = Array.isArray(value) ? value : [value];
    return def.element ? items.map(item => coerceValue(def.element as $ZodType, item)) : items;
  }
  if (Array.isArray(value)) {
    // a repeated key on a single-value field: the last value wins, as with Object.fromEntries
    return coerceValue(schema, value.at(-1));
  }
  if (value === "" && isEmptyMeaningless(inner.schema)) {
    // undefined would mean "unchanged" to a patch (onlyDirty), so a field that accepts null is cleared with null
    return inner.nullable ? null : undefined;
  }
  switch (def.type) {
    case "number":
      return typeof value === "string" ? parseDecimal(value) : value;
    case "boolean":
      if (value === "true") return true;
      if (value === "false") return false;
      return value;
    default:
      return value;
  }
}

/**
 * Converts form values to the types the schema expects (e.g. "12" to 12, "true" to true) before validation,
 * so the schema only has to run once.
 * @param shape - The shape of the object schema.
 * @param input - The raw form values.
 * @returns The converted form values.
 */
export function coerceFormInput(shape: Record<string, $ZodType>, input: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(input).map(([key, value]) => {
    const fieldSchema = Object.hasOwn(shape, key) ? shape[key] : undefined;
    return [key, fieldSchema ? coerceValue(fieldSchema, value) : value];
  }));
}
