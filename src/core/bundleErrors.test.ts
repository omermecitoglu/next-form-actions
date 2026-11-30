import { describe, expect, it } from "vitest";
import { bundleErrors } from "./bundleErrors";
import type { $ZodIssue } from "zod/v4/core";

describe("bundleErrors", () => {
  it("should return the customErrorCode from params when issue code is 'custom'", () => {
    const issues: $ZodIssue[] = [
      {
        code: "custom",
        path: ["username"],
        message: "Some fallback message",
        params: {
          customErrorCode: "username_taken",
        },
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      username: [{ code: "username_taken" }],
    });
  });

  it("should keep the other params of a custom issue", () => {
    const issues: $ZodIssue[] = [
      {
        code: "custom",
        path: ["password"],
        message: "Some fallback message",
        params: {
          customErrorCode: "too_weak",
          score: 1,
        },
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      password: [{ code: "too_weak", params: { score: 1 } }],
    });
  });

  it("should fall back to the issue message when customErrorCode is missing in a custom issue", () => {
    const issues: $ZodIssue[] = [
      {
        code: "custom",
        path: ["password"],
        message: "weak_password",
        params: undefined,
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      password: [{ code: "weak_password" }],
    });
  });

  it("should return a formatted code for 'invalid_format' issues", () => {
    const issues: $ZodIssue[] = [
      {
        code: "invalid_format",
        path: ["website"],
        format: "url",
        message: "Invalid url",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      website: [{ code: "invalid_url" }],
    });
  });

  it("should return 'required' when an invalid_type issue indicates a missing value", () => {
    const issues: $ZodIssue[] = [
      {
        code: "invalid_type",
        path: ["email"],
        expected: "string",
        message: "expected string, received undefined",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      email: [{ code: "required" }],
    });
  });

  it("should return 'invalid_type' with the expected type for other type mismatches", () => {
    const issues: $ZodIssue[] = [
      {
        code: "invalid_type",
        path: ["age"],
        expected: "number",
        message: "Expected number, received string",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      age: [{ code: "invalid_type", params: { expected: "number" } }],
    });
  });

  it("should include the limits of 'too_small' and 'too_big'", () => {
    const issues: $ZodIssue[] = [
      {
        code: "too_small",
        path: ["password"],
        message: "Too short",
        origin: "string",
        minimum: 8,
      },
      {
        code: "too_big",
        path: ["age"],
        message: "Too big",
        origin: "number",
        maximum: 120,
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      password: [{ code: "too_small", params: { minimum: 8, origin: "string" } }],
      age: [{ code: "too_big", params: { maximum: 120, origin: "number" } }],
    });
  });

  it("should include the allowed values of 'invalid_value' and the divisor of 'not_multiple_of'", () => {
    const issues: $ZodIssue[] = [
      {
        code: "invalid_value",
        path: ["role"],
        values: ["admin", "user"],
        message: "Invalid option",
      },
      {
        code: "not_multiple_of",
        path: ["quantity"],
        divisor: 5,
        message: "Invalid number",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      role: [{ code: "invalid_value", params: { values: ["admin", "user"] } }],
      quantity: [{ code: "not_multiple_of", params: { divisor: 5 } }],
    });
  });

  it("should return the issue code for other issues", () => {
    const issues: $ZodIssue[] = [
      {
        code: "unrecognized_keys",
        path: [],
        keys: ["extra"],
        message: "Unrecognized key",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      "": [{ code: "unrecognized_keys" }],
    });
  });

  it("should collect several errors of the same field", () => {
    const issues: $ZodIssue[] = [
      {
        code: "too_small",
        path: ["password"],
        message: "Too short",
        origin: "string",
        minimum: 8,
      },
      {
        code: "invalid_format",
        path: ["password"],
        format: "regex",
        pattern: "[0-9]",
        message: "Invalid string",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      password: [
        { code: "too_small", params: { minimum: 8, origin: "string" } },
        { code: "invalid_regex" },
      ],
    });
  });

  it("should key nested errors by their full path", () => {
    const issues: $ZodIssue[] = [
      {
        code: "invalid_type",
        path: ["tags", 1],
        expected: "string",
        message: "expected string, received undefined",
      },
    ];

    expect(bundleErrors(issues)).toEqual({
      "tags.1": [{ code: "required" }],
    });
  });
});
