# Migrating from v1 to v2

In v2, a form action no longer returns a flat `Record<string, string>`. It resolves to a typed `FormActionState<Data>`:

```typescript
type FormActionState<Data = undefined> =
  | { status: "idle" }                                  // before the first submission
  | { status: "success", data: Data }                   // the action returned normally
  | { status: "failure", fieldErrors: Record<string, FieldError[]>, message?: FormMessage };

type FieldError = { code: string, params?: Record<string, unknown> };
type FormMessage = { type: "error" | "warning", text: string };
```

These types are exported, along with `FormAction<Data>` (the signature of a bound action, e.g. for a form component's `action` prop), so you no longer need to declare your own. A prop that only calls the action can be typed `FormAction<unknown>`: it accepts any action, whatever data it returns. If the component is generic over `Data` (e.g. `<Form<Data>>`), bind the action into a variable first (`const action = createSupplier.bind(null, locale)`). Written inline in the prop, `bind` makes TypeScript infer `Data` as `unknown`.

## 1. Signal success by returning

`displayMessage("success", ...)` is gone. When the action finishes normally, the state becomes `{ status: "success" }`, so you don't need a message to tell the form it worked.

```diff
   action: input => (async (saleId: SaleDTO["id"]) => {
     // ...
     updateTag(`getSingleSale(${saleId})`);
-    displayMessage("success", "OK");
   }),
```

On the client, check `state.status === "success"` (e.g. to close a modal) instead of looking for a `"[success]"` key.

## 2. Return data directly

The action's return value becomes `state.data`, typed from what you return. You no longer need to serialize it into a message.

```diff
   action: input => (async (locale: AppLocale, onSuccess: "redirect" | "return") => {
     const createdElectricEntry = await insertElectricEntry(input);
     updateTag("getElectricEntryIds(...)");
     if (onSuccess === "return") {
-      displayMessage("success", JSON.stringify(createdElectricEntry));
+      return createdElectricEntry;
     }
     return redirect({ /* ... */ }, "replace");
   }),
```

```diff
- const entry = JSON.parse(state["[success]"]);
+ if (state.status === "success") {
+   const entry = state.data; // typed as the returned entry
+ }
```

## 3. Only use `displayMessage` for errors and warnings

`displayMessage` accepts only `"error"` and `"warning"`. Custom message types are removed. It still stops the action, and the result is:

```typescript
{ status: "failure", fieldErrors: {}, message: { type: "error", text: "SALE_ALREADY_COMPLETED" } }
```

```diff
- const error = state["[error]"];
- const warning = state["[warning]"];
+ const message = state.status === "failure" ? state.message : undefined;
```

`displayMessage` throws an object that is **not** an `Error`, so a `catch` block guarded by `Error.isError(error)` won't swallow it or turn a warning into an error.

## 4. Move field-level checks into the schema

If an error belongs to a field (for example, "email already taken"), report it from the schema instead of with `displayMessage`. Async refinements are supported:

```diff
   schema: z.object({
-    email: z.email(),
+    email: z.email().refine(
+      async email => !(await emailExists(email)),
+      { params: { customErrorCode: "taken" } },
+    ),
   }),
   action: input => (async () => {
-    if (await emailExists(input.email)) {
-      displayMessage("error", "EMAIL_TAKEN");
-    }
     // ...
   }),
```

The result is `fieldErrors: { email: [{ code: "taken" }] }`.

## 5. Read field errors from `fieldErrors`

Field errors moved from top-level keys into `fieldErrors`. Each field holds a **list** of errors, so a field can report more than one problem.

```diff
- const emailError = state.email;            // "REQUIRED"
+ const emailErrors = state.status === "failure" ? state.fieldErrors.email : undefined;
+ // [{ code: "required" }]
```

Nested errors are keyed by their full path, e.g. `"tags.1"` for the second value of an array field.

## 6. Update error codes

Error codes are no longer uppercased. They are Zod's issue codes or your own custom codes, exactly as written.

| v1 | v2 |
|---|---|
| `REQUIRED` | `required` |
| `TOO_SMALL` | `too_small`, with `params: { minimum, origin }` |
| `TOO_BIG` | `too_big`, with `params: { maximum, origin }` |
| `INVALID_TYPE` | `invalid_type`, with `params: { expected }` |
| `INVALID_EMAIL`, `INVALID_URL`, ... | `invalid_email`, `invalid_url`, ... |
| `UNKNOWN_ERROR` | The actual Zod code, e.g. `invalid_value` (with `params: { values }`) for enums |
| `customErrorCode: "taken"` → `TAKEN` | `taken` (as written) |

If your translation keys are uppercase, either rename them or map with `code.toUpperCase()` while migrating.

`origin` tells you what the limit applies to (`"string"`, `"number"`, `"array"`, ...), so you can write "at least 3 characters" instead of "at least 3".

## 7. Use `{ status: "idle" }` as the initial state

```diff
- const [state, formAction] = useActionState(completeSale.bind(null, saleId), {});
+ const [state, formAction] = useActionState(completeSale.bind(null, saleId), { status: "idle" });
```

## Other changes

- **Repeated form keys.** Fields defined as `z.array(...)` now receive every value of a repeated key (checkbox groups, multi-selects). A single value is wrapped in an array. Other fields keep the last value, as before.
- **Async schemas.** Schemas are validated with `safeParseAsync`, so async refinements and transforms work.
