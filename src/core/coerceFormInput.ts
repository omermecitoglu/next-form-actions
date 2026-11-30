import type { $ZodType } from "zod/v4/core";

type LooseDef = {
  type: string,
  innerType?: $ZodType,
  in?: $ZodType,
  element?: $ZodType,
  getter?: () => $ZodType,
};

/**
 * Strips wrappers (optional, default, pipe, ...) to find the schema that decides the value's type.
 * @param schema - The schema of a single field.
 * @returns The innermost schema.
 */
function unwrap(schema: $ZodType): $ZodType {
  const def = schema._zod.def as LooseDef;
  switch (def.type) {
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
      return def.innerType ? unwrap(def.innerType) : schema;
    case "pipe":
      return def.in ? unwrap(def.in) : schema;
    case "lazy":
      return def.getter ? unwrap(def.getter()) : schema;
    default:
      return schema;
  }
}

/**
 * Converts a single form value to the type its schema expects. Values that can't be converted are left as they are,
 * so the schema can report them.
 * @param schema - The schema of the field.
 * @param value - The raw form value.
 * @returns The converted value.
 */
function coerceValue(schema: $ZodType, value: unknown): unknown {
  const def = unwrap(schema)._zod.def as LooseDef;
  if (def.type === "array") {
    if (value === undefined) return value;
    const items = Array.isArray(value) ? value : [value];
    return def.element ? items.map(item => coerceValue(def.element as $ZodType, item)) : items;
  }
  if (Array.isArray(value)) {
    // a repeated key on a single-value field: the last value wins, as with Object.fromEntries
    return coerceValue(schema, value.at(-1));
  }
  switch (def.type) {
    case "number":
      return typeof value === "string" ? parseFloat(value) : value;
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
