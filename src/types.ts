/**
 * A single validation error of a field.
 */
export type FieldError = {
  /**
   * The error code, e.g. "required", "too_small", "invalid_email" or a custom code.
   */
  code: string,
  /**
   * Details of the error, e.g. `{ minimum: 3, origin: "string" }` for "too_small".
   */
  params?: Record<string, unknown>,
};

/**
 * A form-level message produced by `displayMessage`.
 */
export type FormMessage = {
  type: "error" | "warning",
  /**
   * The display text or a translation key.
   */
  text: string,
};

type IdleState = {
  status: "idle",
};

type SuccessState<Data> = {
  status: "success",
  /**
   * The value returned by the action.
   */
  data: Data,
};

type FailureState = {
  status: "failure",
  /**
   * Validation errors, keyed by the full path of the field (e.g. "tags.1").
   */
  fieldErrors: Record<string, FieldError[]>,
  message?: FormMessage,
};

/**
 * The state of a form action, to be used with `useActionState`.
 * Use `{ status: "idle" }` as the initial state.
 */
export type FormActionState<Data = undefined> = IdleState | SuccessState<Data> | FailureState;

/**
 * A form action, as returned by `defineFormAction`. With its extra arguments bound
 * (e.g. `action.bind(null, id)`), it becomes a `FormAction<Data>` that `useActionState` accepts.
 *
 * The action never reads `previousState`, so it is typed as `unknown`. That keeps `Data` only
 * in the return type, so `FormAction<unknown>` accepts any form action.
 */
export type FormAction<Data = undefined, Args extends unknown[] = []> = (
  ...params: [...Args, previousState: unknown, formData: FormData]
) => Promise<FormActionState<Data>>;
