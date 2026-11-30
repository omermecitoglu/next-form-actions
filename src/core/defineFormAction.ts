import { formDataToObject } from "../utils/formDataToObject";
import { bundleErrors } from "./bundleErrors";
import { coerceFormInput } from "./coerceFormInput";
import { DisplayMessage } from "./displayMessage";
import type { FormActionState } from "../types";
import type { ZodObject, ZodType } from "zod";

/**
 * Describes the definition of a type-safe server action for forms.
 */
type ActionDefinition<Shape extends Record<string, ZodType>, SchemaI, SchemaO, Args extends unknown[], Data> = {
  /**
   * An array of middleware functions to execute before the action. (Optional)
   */
  middlewares?: (() => void | Promise<void>)[],
  /**
   * The Zod schema used to validate form data.
   */
  schema: ZodType<SchemaO, SchemaI> & ZodObject<Shape>,
  /**
   * The function to execute if validation succeeds. Receives parsed data and returns a function for additional arguments.
   * Its return value becomes the `data` of the success state.
   */
  action: (input: SchemaO) => ((...args: [...Args]) => Data | Promise<Data>),
};

type FormActionParams<Args extends unknown[], Data> = [...Args, previousState: FormActionState<Data>, formData: FormData];

type FormAction<Args extends unknown[], Data> = (...allParams: FormActionParams<Args, Data>) => Promise<FormActionState<Data>>;

/**
 * Defines a type-safe React server action for forms, validating form data with Zod and handling errors internally.
 *
 * @param definition - The form action definition object.
 * @param definition.middleware - An array of middleware functions to execute before the action. (Optional)
 * @param definition.schema - The Zod schema used to validate form data.
 * @param definition.action - The function to execute if validation succeeds.
 * @returns The server action, which resolves to a `FormActionState`.
 */
export function defineFormAction<
  Shape extends Record<string, ZodType>,
  SchemaI,
  SchemaO,
  Args extends unknown[],
  Data = undefined,
>(definition: ActionDefinition<Shape, SchemaI, SchemaO, Args, Data>): FormAction<Args, Data> {
  async function handler(...allParams: FormActionParams<Args, Data>): Promise<FormActionState<Data>> {
    if (definition.middlewares) {
      await Promise.all(definition.middlewares.map(middleware => middleware()));
    }

    const formData = allParams[allParams.length - 1] as FormData;
    const customArgs = allParams.slice(0, allParams.length - 2) as Args;

    const input = coerceFormInput(definition.schema.shape, formDataToObject(formData));
    const validation = await definition.schema.safeParseAsync(input);
    if (!validation.success) {
      return { status: "failure", fieldErrors: bundleErrors(validation.error.issues) };
    }
    try {
      const data = await definition.action(validation.data as SchemaO)(...customArgs);
      return { status: "success", data };
    } catch (error) {
      if (error instanceof DisplayMessage) {
        return { status: "failure", fieldErrors: {}, message: error.message };
      }
      throw error;
    }
  }
  return handler as FormAction<Args, Data>;
}
