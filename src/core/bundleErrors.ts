import type { FieldError } from "../types";
import type { $ZodIssue } from "zod/v4/core";

/**
 * Maps a Zod issue to a field error.
 * @param issue - The Zod issue object.
 * @returns The error code and the parameters of the issue.
 */
function toFieldError(issue: $ZodIssue): FieldError {
  switch (issue.code) {
    case "custom": {
      const { customErrorCode, ...params } = issue.params ?? {};
      const code = typeof customErrorCode === "string" ? customErrorCode : issue.message;
      return Object.keys(params).length ? { code, params } : { code };
    }
    case "invalid_format":
      return { code: `invalid_${issue.format}` }; // e.g., invalid_email, invalid_url, invalid_uuid
    case "invalid_type": {
      if ((/expected .+?, received undefined/).test(issue.message)) {
        return { code: "required" };
      }
      return { code: issue.code, params: { expected: issue.expected } };
    }
    case "too_small":
      return { code: issue.code, params: { minimum: issue.minimum, origin: issue.origin } };
    case "too_big":
      return { code: issue.code, params: { maximum: issue.maximum, origin: issue.origin } };
    case "invalid_value":
      return { code: issue.code, params: { values: issue.values } };
    case "not_multiple_of":
      return { code: issue.code, params: { divisor: issue.divisor } };
    default:
      return { code: issue.code };
  }
}

/**
 * Groups Zod issues by the full path of their field.
 * @param issues - Array of Zod issues.
 * @returns An object mapping field paths (e.g. "tags.1") to their errors.
 */
export function bundleErrors(issues: $ZodIssue[]): Record<string, FieldError[]> {
  const fieldErrors: Record<string, FieldError[]> = {};
  for (const issue of issues) {
    const path = issue.path.map(String).join(".");
    fieldErrors[path] ??= [];
    fieldErrors[path].push(toFieldError(issue));
  }
  return fieldErrors;
}
