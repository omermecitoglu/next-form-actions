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

  it("should keep every value of an array field and convert each one", () => {
    const schema = z.object({
      tags: z.array(z.string()),
      ids: z.array(z.number()).optional(),
    });
    expect(coerceFormInput(schema.shape, { tags: ["a", "b"], ids: ["1", "2"] })).toEqual({ tags: ["a", "b"], ids: [1, 2] });
  });

  it("should wrap a single value of an array field into an array", () => {
    const schema = z.object({ tags: z.array(z.string()) });
    expect(coerceFormInput(schema.shape, { tags: "a" })).toEqual({ tags: ["a"] });
  });

  it("should keep the last value of a repeated single-value field", () => {
    const schema = z.object({ agreed: z.boolean(), name: z.string() });
    expect(coerceFormInput(schema.shape, { agreed: ["false", "true"], name: ["a", "b"] })).toEqual({ agreed: true, name: "b" });
  });

  it("should not touch missing values", () => {
    const schema = z.object({ foo: z.number().optional() });
    expect(coerceFormInput(schema.shape, {})).toEqual({});
  });

  describe("empty strings", () => {
    const coerce = (shape: Record<string, z.ZodType>, input: Record<string, unknown>) => coerceFormInput(shape, input);

    it("should turn an empty number into undefined, or null when the field is nullable", () => {
      const shape = {
        plain: z.number(),
        optional: z.number().optional(),
        nullable: z.number().nullable(),
        nullish: z.number().nullish(),
        nullableOptional: z.number().nullable().optional(),
        optionalNullable: z.number().optional().nullable(),
      };
      const input = { plain: "", optional: "", nullable: "", nullish: "", nullableOptional: "", optionalNullable: "" };
      expect(coerce(shape, input)).toEqual({
        plain: undefined,
        optional: undefined,
        nullable: null,
        nullish: null,
        nullableOptional: null,
        optionalNullable: null,
      });
    });

    it("should never produce NaN for an empty number", () => {
      const schema = z.object({ required: z.number(), optional: z.number().optional() });
      const input = coerce(schema.shape, { required: "", optional: "" });
      expect(Object.values(input).some(value => Number.isNaN(value))).toBe(false);
      const result = schema.safeParse(input);
      expect(result.success).toBe(false);
      expect(result.error?.issues.map(issue => issue.path[0])).toEqual(["required"]);
    });

    it("should let defaults apply to an empty field", () => {
      const schema = z.object({ count: z.number().default(5), flag: z.boolean().default(true) });
      expect(schema.parse(coerce(schema.shape, { count: "", flag: "" }))).toEqual({ count: 5, flag: true });
    });

    it("should clear a nullable field that has a default with null, not the default", () => {
      const schema = z.object({ count: z.number().nullable().default(5) });
      expect(schema.parse(coerce(schema.shape, { count: "" }))).toEqual({ count: null });
    });

    it("should not let z.coerce turn an empty value into 0 or a falsy value", () => {
      const schema = z.object({
        count: z.coerce.number().optional(),
        flag: z.coerce.boolean().nullable(),
        big: z.coerce.bigint().optional(),
      });
      const input = coerce(schema.shape, { count: "", flag: "", big: "" });
      expect(schema.parse(input)).toEqual({ count: undefined, flag: null, big: undefined });
    });

    it("should treat empty booleans, bigints and dates as no value", () => {
      const shape = {
        flag: z.boolean().optional(),
        big: z.bigint().nullable(),
        date: z.date().optional(),
        coercedDate: z.coerce.date().nullable(),
      };
      expect(coerce(shape, { flag: "", big: "", date: "", coercedDate: "" })).toEqual({
        flag: undefined,
        big: null,
        date: undefined,
        coercedDate: null,
      });
    });

    it("should keep values that only look empty", () => {
      const shape = { zero: z.number(), no: z.boolean(), text: z.string() };
      expect(coerce(shape, { zero: "0", no: "false", text: "0" })).toEqual({ zero: 0, no: false, text: "0" });
    });

    it("should keep a whitespace-only number as it is for the schema to reject", () => {
      const schema = z.object({ count: z.number().optional() });
      expect(schema.safeParse(coerce(schema.shape, { count: " " })).success).toBe(false);
    });

    it("should turn an empty enum or literal into no value unless \"\" is one of its values", () => {
      const shape = {
        status: z.enum(["draft", "published"]).nullable(),
        withEmpty: z.enum(["", "draft"]),
        literal: z.literal("yes").optional(),
        emptyLiteral: z.literal(""),
        nativeEnum: z.enum({ A: "a", B: "b" }).optional(),
      };
      expect(coerce(shape, { status: "", withEmpty: "", literal: "", emptyLiteral: "", nativeEnum: "" })).toEqual({
        status: null,
        withEmpty: "",
        literal: undefined,
        emptyLiteral: "",
        nativeEnum: undefined,
      });
    });

    it("should keep an empty plain string, even when it is nullable or has length checks", () => {
      const shape = {
        plain: z.string(),
        nullable: z.string().nullable(),
        optional: z.string().optional(),
        min: z.string().min(1).nullable(),
        trimmed: z.string().trim().nullable(),
      };
      expect(coerce(shape, { plain: "", nullable: "", optional: "", min: "", trimmed: "" })).toEqual({
        plain: "",
        nullable: "",
        optional: "",
        min: "",
        trimmed: "",
      });
    });

    it("should turn an empty formatted string into no value when \"\" is not a valid value", () => {
      const shape = {
        isoDate: z.iso.date().nullable(),
        isoDateTime: z.iso.datetime().optional(),
        email: z.email().optional(),
        emailMethod: z.string().email().nullable(),
        uuid: z.uuid().nullish(),
        url: z.url().optional(),
        startsWith: z.string().startsWith("SKU-").nullable(),
      };
      const input = { isoDate: "", isoDateTime: "", email: "", emailMethod: "", uuid: "", url: "", startsWith: "" };
      expect(coerce(shape, input)).toEqual({
        isoDate: null,
        isoDateTime: undefined,
        email: undefined,
        emailMethod: null,
        uuid: null,
        url: undefined,
        startsWith: null,
      });
    });

    it("should keep an empty formatted string when \"\" passes the schema", () => {
      const shape = {
        digits: z.string().regex(/^\d*$/).nullable(),
        lowercase: z.string().lowercase().optional(),
      };
      expect(coerce(shape, { digits: "", lowercase: "" })).toEqual({ digits: "", lowercase: "" });
    });

    it("should leave an empty formatted string with an async refinement to the schema", () => {
      const shape = { email: z.email().refine(() => Promise.resolve(true)).nullable() };
      expect(() => coerce(shape, { email: "" })).not.toThrow();
    });

    it("should still convert non-empty formatted strings as they are", () => {
      const shape = { date: z.iso.date().nullable() };
      expect(coerce(shape, { date: "2026-12-03" })).toEqual({ date: "2026-12-03" });
    });

    it("should look for nullable through pipes, transforms and lazy schemas", () => {
      const shape = {
        piped: z.number().pipe(z.number().min(0)).nullable(),
        transformed: z.number().nullable().transform(value => value ?? 0),
        lazy: z.lazy(() => z.number().nullable()),
        readonly: z.number().nullable().readonly(),
        caught: z.number().nullable().catch(1),
      };
      expect(coerce(shape, { piped: "", transformed: "", lazy: "", readonly: "", caught: "" })).toEqual({
        piped: null,
        transformed: null,
        lazy: null,
        readonly: null,
        caught: null,
      });
    });

    it("should turn an empty nullable union into null when \"\" can't be a value", () => {
      const shape = {
        destination: z.union([z.enum(["omer-bni", "cash-register"]), z.null()]).optional(),
        reversed: z.union([z.null(), z.enum(["a", "b"])]),
        count: z.union([z.number(), z.null()]),
        date: z.union([z.iso.date(), z.null()]),
        multi: z.union([z.literal("a"), z.literal("b"), z.null()]),
        multiWithEmpty: z.union([z.literal("a"), z.literal(""), z.null()]),
        text: z.union([z.string(), z.null()]),
        enumWithEmpty: z.union([z.enum(["", "a"]), z.null()]),
        either: z.number().or(z.string()),
      };
      const input = {
        destination: "",
        reversed: "",
        count: "",
        date: "",
        multi: "",
        multiWithEmpty: "",
        text: "",
        enumWithEmpty: "",
        either: "",
      };
      expect(coerce(shape, input)).toEqual({
        destination: null,
        reversed: null,
        count: null,
        date: null,
        multi: null,
        multiWithEmpty: "",
        text: "",
        enumWithEmpty: "",
        either: "",
      });
    });

    it("should convert non-empty values inside a single-type nullable union", () => {
      const shape = {
        count: z.union([z.number(), z.null()]),
        flag: z.union([z.boolean(), z.null()]),
      };
      expect(coerce(shape, { count: "42", flag: "true" })).toEqual({ count: 42, flag: true });
    });

    it("should convert empty items of an array field one by one", () => {
      const shape = {
        numbers: z.array(z.number()),
        nullableNumbers: z.array(z.number().nullable()),
        strings: z.array(z.string()),
        dates: z.array(z.iso.date()).optional(),
      };
      expect(coerce(shape, { numbers: ["1", ""], nullableNumbers: ["", "2"], strings: ["", "a"], dates: "" })).toEqual({
        numbers: [1, undefined],
        nullableNumbers: [null, 2],
        strings: ["", "a"],
        dates: [undefined],
      });
    });

    it("should use the last value of a repeated field, even when it is empty", () => {
      const shape = { count: z.number().nullable(), flag: z.boolean().optional() };
      expect(coerce(shape, { count: ["5", ""], flag: ["", "true"] })).toEqual({ count: null, flag: true });
    });

    it("should not touch keys outside the schema or missing keys", () => {
      const shape = { count: z.number().nullable() };
      expect(coerce(shape, { other: "" })).toEqual({ other: "" });
    });

    it("should let a patch schema tell a cleared field from an unchanged one", () => {
      const patch = z.object({
        barcode: z.string().nullable().optional(),
        stockLimit: z.number().nullable().optional(),
        expiresAt: z.iso.date().nullable().optional(),
      });
      const cleared = patch.parse(coerce(patch.shape, { stockLimit: "", expiresAt: "" }));
      expect(cleared).toEqual({ stockLimit: null, expiresAt: null });
      expect("barcode" in cleared).toBe(false);
    });
  });

  describe("numbers", () => {
    it("should read plain decimal notations", () => {
      const shape = { values: z.array(z.number()) };
      const input = { values: ["12", "-3", "+4", "0.5", ".5", "5.", "1e3", "2.5E-2", " 7 ", "007", "-0"] };
      expect(coerceFormInput(shape, input)).toEqual({ values: [12, -3, 4, 0.5, 0.5, 5, 1000, 0.025, 7, 7, -0] });
    });

    it("should leave partial or foreign numbers as they are for the schema to reject", () => {
      const schema = z.object({ values: z.array(z.number()) });
      const raw = [
        "12abc",
        "1,5",
        "1.000,5",
        "0x10",
        "0b1",
        "0o7",
        "Infinity",
        "-Infinity",
        "NaN",
        "1e",
        "e3",
        ".",
        "-",
        "1 2",
        "1_000",
        " ",
      ];
      const input = coerceFormInput(schema.shape, { values: raw });
      expect(input).toEqual({ values: raw });
      const result = schema.safeParse(input);
      expect(result.success).toBe(false);
      expect(result.error?.issues).toHaveLength(raw.length);
    });

    it("should let the schema reject a number too large to represent", () => {
      const schema = z.object({ count: z.number() });
      const input = coerceFormInput(schema.shape, { count: "1e400" });
      expect(input).toEqual({ count: Infinity });
      expect(schema.safeParse(input).success).toBe(false);
    });

    it("should keep non-string values as they are", () => {
      const shape = { count: z.number() };
      expect(coerceFormInput(shape, { count: 5 })).toEqual({ count: 5 });
    });
  });
});
