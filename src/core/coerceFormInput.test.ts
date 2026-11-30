import { describe, expect, it } from "vitest";
import z from "zod";
import { coerceFormInput } from "./coerceFormInput";

describe("coerceFormInput", () => {
  it("should convert strings to numbers", () => {
    const schema = z.object({
      foo: z.string(),
      baz: z.number(),
    });
    expect(coerceFormInput(schema.shape, { foo: "bar", baz: "2026" })).toEqual({ foo: "bar", baz: 2026 });
  });

  it("should convert strings to booleans", () => {
    const schema = z.object({
      yes: z.boolean(),
      no: z.boolean(),
    });
    expect(coerceFormInput(schema.shape, { yes: "true", no: "false" })).toEqual({ yes: true, no: false });
  });

  it("should leave fake boolean values as they are", () => {
    const schema = z.object({
      foo: z.boolean(),
      bar: z.boolean(),
    });
    expect(coerceFormInput(schema.shape, { foo: "yes", bar: "on" })).toEqual({ foo: "yes", bar: "on" });
  });

  it("should look through optional, default, nullable and pipe wrappers", () => {
    const schema = z.object({
      a: z.number().optional(),
      b: z.number().default(1),
      c: z.boolean().nullable(),
      d: z.number().pipe(z.number().min(0)),
      e: z.number().transform(value => value * 2),
      f: z.lazy(() => z.number()),
    });
    const input = { a: "1", b: "2", c: "true", d: "3", e: "4", f: "5" };
    expect(coerceFormInput(schema.shape, input)).toEqual({ a: 1, b: 2, c: true, d: 3, e: 4, f: 5 });
  });

  it("should keep keys that are not in the schema untouched", () => {
    const schema = z.object({ foo: z.number() });
    expect(coerceFormInput(schema.shape, { foo: "1", other: "2" })).toEqual({ foo: 1, other: "2" });
  });

  it("should not touch missing values", () => {
    const schema = z.object({ foo: z.number().optional() });
    expect(coerceFormInput(schema.shape, {})).toEqual({});
  });
});
