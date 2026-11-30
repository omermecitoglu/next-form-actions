import { describe, expect, it } from "vitest";
import { DisplayMessage, displayMessage } from "./displayMessage";

describe("displayMessage", () => {
  it("should throw a DisplayMessage with the given type and text", () => {
    expect(() => displayMessage("warning", "LOW_STOCK")).toThrow(DisplayMessage);
    try {
      displayMessage("error", "UNAUTHORIZED_ACCESS");
    } catch (error) {
      expect(error).toBeInstanceOf(DisplayMessage);
      expect((error as DisplayMessage).message).toEqual({ type: "error", text: "UNAUTHORIZED_ACCESS" });
    }
  });

  it("should not be an Error, so error-only catch blocks let it pass", () => {
    try {
      displayMessage("error", "UNAUTHORIZED_ACCESS");
    } catch (error) {
      expect(Error.isError(error)).toBe(false);
    }
  });
});
