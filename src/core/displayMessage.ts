import type { FormMessage } from "../types";

/**
 * Thrown by `displayMessage`. Deliberately not an `Error`, so `catch` blocks that only handle errors
 * (e.g. `if (Error.isError(error))`) let it pass through.
 */
export class DisplayMessage {
  constructor(readonly message: FormMessage) {}
}

/**
 * Stops the action and returns a failure state with a form-level message.
 * @param type - The type of the message.
 * @param text - The display text or a translation key.
 */
export function displayMessage(type: FormMessage["type"], text: string): never {
  throw new DisplayMessage({ type, text });
}
