# next-form-actions

[![npm version](https://img.shields.io/npm/v/@omer-x/next-form-actions?logo=npm&logoColor=CB3837&color=CB3837)](https://www.npmjs.com/package/@omer-x/next-form-actions)
[![npm downloads](https://img.shields.io/npm/dm/@omer-x/next-form-actions?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNi4wIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjQgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZD0iTTI4OCAzMmMwLTE3LjctMTQuMy0zMi0zMi0zMnMtMzIgMTQuMy0zMiAzMmwwIDI0Mi43LTczLjQtNzMuNGMtMTIuNS0xMi41LTMyLjgtMTIuNS00NS4zIDBzLTEyLjUgMzIuOCAwIDQ1LjNsMTI4IDEyOGMxMi41IDEyLjUgMzIuOCAxMi41IDQ1LjMgMGwxMjgtMTI4YzEyLjUtMTIuNSAxMi41LTMyLjggMC00NS4zcy0zMi44LTEyLjUtNDUuMyAwTDI4OCAyNzQuNyAyODggMzJ6TTY0IDM1MmMtMzUuMyAwLTY0IDI4LjctNjQgNjRsMCAzMmMwIDM1LjMgMjguNyA2NCA2NCA2NGwzODQgMGMzNS4zIDAgNjQtMjguNyA2NC02NGwwLTMyYzAtMzUuMy0yOC43LTY0LTY0LTY0bC0xMDEuNSAwLTQ1LjMgNDUuM2MtMjUgMjUtNjUuNSAyNS05MC41IDBMMTY1LjUgMzUyIDY0IDM1MnptMzY4IDU2YTI0IDI0IDAgMSAxIDAgNDggMjQgMjQgMCAxIDEgMC00OHoiIGZpbGw9IiMwMDc4MjAiIC8+PC9zdmc+&color=007820)](https://www.npmjs.com/package/@omer-x/next-form-actions)
[![codecov](https://codecov.io/gh/omermecitoglu/next-form-actions/branch/main/graph/badge.svg)](https://codecov.io/gh/omermecitoglu/next-form-actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNi4wIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjQgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZD0iTTM4NCAzMmwxMjggMGMxNy43IDAgMzIgMTQuMyAzMiAzMnMtMTQuMyAzMi0zMiAzMkwzOTguNCA5NmMtNS4yIDI1LjgtMjIuOSA0Ny4xLTQ2LjQgNTcuM0wzNTIgNDQ4bDE2MCAwYzE3LjcgMCAzMiAxNC4zIDMyIDMycy0xNC4zIDMyLTMyIDMybC0xOTIgMC0xOTIgMGMtMTcuNyAwLTMyLTE0LjMtMzItMzJzMTQuMy0zMiAzMi0zMmwxNjAgMCAwLTI5NC43Yy0yMy41LTEwLjMtNDEuMi0zMS42LTQ2LjQtNTcuM0wxMjggOTZjLTE3LjcgMC0zMi0xNC4zLTMyLTMyczE0LjMtMzIgMzItMzJsMTI4IDBjMTQuNi0xOS40IDM3LjgtMzIgNjQtMzJzNDkuNCAxMi42IDY0IDMyem01NS42IDI4OGwxNDQuOSAwTDUxMiAxOTUuOCA0MzkuNiAzMjB6TTUxMiA0MTZjLTYyLjkgMC0xMTUuMi0zNC0xMjYtNzguOWMtMi42LTExIDEtMjIuMyA2LjctMzIuMWw5NS4yLTE2My4yYzUtOC42IDE0LjItMTMuOCAyNC4xLTEzLjhzMTkuMSA1LjMgMjQuMSAxMy44bDk1LjIgMTYzLjJjNS43IDkuOCA5LjMgMjEuMSA2LjcgMzIuMUM2MjcuMiAzODIgNTc0LjkgNDE2IDUxMiA0MTZ6TTEyNi44IDE5NS44TDU0LjQgMzIwbDE0NC45IDBMMTI2LjggMTk1Ljh6TS45IDMzNy4xYy0yLjYtMTEgMS0yMi4zIDYuNy0zMi4xbDk1LjItMTYzLjJjNS04LjYgMTQuMi0xMy44IDI0LjEtMTMuOHMxOS4xIDUuMyAyNC4xIDEzLjhsOTUuMiAxNjMuMmM1LjcgOS44IDkuMyAyMS4xIDYuNyAzMi4xQzI0MiAzODIgMTg5LjcgNDE2IDEyNi44IDQxNlMxMS43IDM4MiAuOSAzMzcuMXoiIGZpbGw9IiNEMEE4MUMiIC8+PC9zdmc+)](https://opensource.org/licenses/MIT)
[![GitHub last commit](https://img.shields.io/github/last-commit/omermecitoglu/next-form-actions?color=c977be&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgNTEyIj48IS0tIUZvbnQgQXdlc29tZSBGcmVlIDYuNi4wIGJ5IEBmb250YXdlc29tZSAtIGh0dHBzOi8vZm9udGF3ZXNvbWUuY29tIExpY2Vuc2UgLSBodHRwczovL2ZvbnRhd2Vzb21lLmNvbS9saWNlbnNlL2ZyZWUgQ29weXJpZ2h0IDIwMjQgRm9udGljb25zLCBJbmMuLS0+PHBhdGggZD0iTTMyMCAzMzZhODAgODAgMCAxIDAgMC0xNjAgODAgODAgMCAxIDAgMCAxNjB6bTE1Ni44LTQ4QzQ2MiAzNjEgMzk3LjQgNDE2IDMyMCA0MTZzLTE0Mi01NS0xNTYuOC0xMjhMMzIgMjg4Yy0xNy43IDAtMzItMTQuMy0zMi0zMnMxNC4zLTMyIDMyLTMybDEzMS4yIDBDMTc4IDE1MSAyNDIuNiA5NiAzMjAgOTZzMTQyIDU1IDE1Ni44IDEyOEw2MDggMjI0YzE3LjcgMCAzMiAxNC4zIDMyIDMycy0xNC4zIDMyLTMyIDMybC0xMzEuMiAweiIgZmlsbD0iI0M5NzdCRSIgLz48L3N2Zz4=)](https://github.com/omermecitoglu/next-form-actions/commits/main/)
[![GitHub issues](https://img.shields.io/github/issues/omermecitoglu/next-form-actions?color=a38eed&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ij4KICA8cGF0aCBkPSJNOCA5LjVhMS41IDEuNSAwIDEgMCAwLTMgMS41IDEuNSAwIDAgMCAwIDNaIiBmaWxsPSIjQTM4RUVEIj48L3BhdGg+CiAgPHBhdGggZD0iTTggMGE4IDggMCAxIDEgMCAxNkE4IDggMCAwIDEgOCAwWk0xLjUgOGE2LjUgNi41IDAgMSAwIDEzIDAgNi41IDYuNSAwIDAgMC0xMyAwWiIgZmlsbD0iI0EzOEVFRCI+PC9wYXRoPgo8L3N2Zz4=)](https://github.com/omermecitoglu/next-form-actions/issues)
[![GitHub stars](https://img.shields.io/github/stars/omermecitoglu/next-form-actions?style=social)](https://github.com/omermecitoglu/next-form-actions)

## Overview

Provides helper functions to define a type-safe React server action for forms, validating form data with Zod and handling errors internally.

## Installation

To install this package

```sh
npm install @omer-x/next-form-actions
```

## Usage

> Upgrading from v1? See the [migration guide](MIGRATION.md).

### Defining an action

```typescript
"use server";
import { defineFormAction, displayMessage } from "@omer-x/next-form-actions";
import z from "zod";
import { authMiddleware } from "./middlewares/session";

export const createUser = defineFormAction({
  middlewares: [authMiddleware],
  schema: z.object({
    name: z.string().min(3),
    age: z.number(), // "30" from the form is converted to 30
    tags: z.array(z.string()), // repeated keys (checkbox groups, multi-selects) become arrays
    email: z.email().refine(
      async email => !(await emailExists(email)), // async checks are supported
      { params: { customErrorCode: "taken" } },
    ),
  }),
  action: input => (async (teamId: string) => {
    if (await isTeamFull(teamId)) {
      displayMessage("error", "TEAM_IS_FULL"); // stops the action with a failure state
    }
    const user = await insertUser(teamId, input);
    return { id: user.id }; // becomes the `data` of the success state
  }),
});
```

### Empty fields

A blank input is sent as `""`. When `""` can't be a value of the field's type, it becomes "no value":

| Field schema | `""` becomes |
|---|---|
| `z.number()`, `z.boolean()`, `z.bigint()`, `z.date()`, `z.enum([...])` | `undefined` |
| the same, wrapped in `.nullable()`, `.nullish()`, or `z.union([T, z.null()])` | `null` |
| a string format (`z.email()`, `z.iso.date()`, `z.string().startsWith(...)`, ...) that rejects `""` | `undefined`, or `null` if nullable |
| `z.string()`, with or without `.nullable()` or `.min()` | `""` (kept: it is a real string value) |
| an enum or literal that has `""` as a value, or a union containing a type that accepts `""` | `""` (kept) |

Nullable fields get `null` so that a cleared field stays different from a missing one (in patch forms that send only the changed fields, a missing field means "unchanged"). To store `null` for an empty plain string, handle it in the schema, e.g. `z.preprocess(value => value === "" ? null : value, z.string().nullable())`.

### Using it in a form

```tsx
"use client";
import { useActionState } from "react";
import { createUser } from "./actions";

export function CreateUserForm({ teamId }: { teamId: string }) {
  const [state, formAction] = useActionState(createUser.bind(null, teamId), { status: "idle" });
  // ...
}
```

### The action state

Every action resolves to a `FormActionState<Data>`:

```typescript
// before the first submission
{ status: "idle" }

// the action returned normally
{ status: "success", data: { id: "abc123" } }

// validation failed
{
  status: "failure",
  fieldErrors: {
    name: [{ code: "too_small", params: { minimum: 3, origin: "string" } }],
    email: [{ code: "taken" }],
    "tags.1": [{ code: "required" }],
  },
}

// displayMessage("error", "TEAM_IS_FULL") was called
{ status: "failure", fieldErrors: {}, message: { type: "error", text: "TEAM_IS_FULL" } }
```

- `fieldErrors` keys are full field paths, and each field can have several errors.
- Error codes are Zod's issue codes (`required`, `too_small`, `too_big`, `invalid_type`, `invalid_value`, `invalid_email`, ...) or the `customErrorCode` of a refinement.
- `displayMessage` accepts `"error"` and `"warning"`. To signal success, return from the action.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
