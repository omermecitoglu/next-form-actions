import { describe, expect, expectTypeOf, it } from "vitest";
import z from "zod";
import { defineFormAction } from "./defineFormAction";
import { displayMessage } from "./displayMessage";
import type { FormAction, FormActionState } from "../types";

const idle = { status: "idle" } as const;

describe("defineFormAction", () => {
  it("should return the action's result as the success data", async () => {
    const serverAction = defineFormAction({
      schema: z.object({
        foo: z.string(),
      }),
      action: input => (async () => {
        return await Promise.resolve({ ...input });
      }),
    });

    const formData = new FormData();
    formData.append("foo", "bar");
    const output = await serverAction(idle, formData);
    expect(output).toEqual({ status: "success", data: { foo: "bar" } });
    expectTypeOf(output).toEqualTypeOf<FormActionState<{ foo: string }>>();
  });

  it("should return undefined data when the action returns nothing", async () => {
    const serverAction = defineFormAction({
      schema: z.object({}),
      action: () => (async () => {
        await Promise.resolve();
      }),
    });

    const output = await serverAction(idle, new FormData());
    expect(output).toEqual({ status: "success", data: undefined });
  });

  it("should pass the bound arguments to the action", async () => {
    const serverAction = defineFormAction({
      schema: z.object({}),
      action: () => ((id: number, label: string) => `${label}-${id}`),
    });

    const output = await serverAction(7, "item", idle, new FormData());
    expect(output).toEqual({ status: "success", data: "item-7" });
    expectTypeOf(serverAction).toEqualTypeOf<FormAction<string, [id: number, label: string]>>();
    expectTypeOf(serverAction.bind(null, 7, "item")).toEqualTypeOf<FormAction<string>>();
  });

  it("should be assignable to FormAction<unknown> whatever its data type", () => {
    const withData = defineFormAction({
      schema: z.object({}),
      action: () => (async () => await Promise.resolve("saved" as const)),
    });
    const redirecting = defineFormAction({
      schema: z.object({}),
      action: () => (async (): Promise<never> => {
        await Promise.resolve();
        throw new Error("redirect");
      }),
    });
    const withoutReturn = defineFormAction({
      schema: z.object({}),
      action: () => (async () => {
        await Promise.resolve();
      }),
    });

    expectTypeOf(withData).toExtend<FormAction<unknown>>();
    expectTypeOf(redirecting).toExtend<FormAction<unknown>>();
    expectTypeOf(withoutReturn).toExtend<FormAction<unknown>>();
    expectTypeOf(withData).toExtend<FormAction<"saved" | "recreated">>();
    expectTypeOf(redirecting).toExtend<FormAction<undefined>>();
  });

  it("should make sure that all the middlewares did not throw any error", async () => {
    const authMiddleware = () => {
      const userId = 1 as number;
      if (userId === 2) {
        throw new Error("not logged in");
      }
    };
    const serverAction = defineFormAction({
      middlewares: [authMiddleware],
      schema: z.object({
        foo: z.string(),
      }),
      action: input => (async () => {
        return await Promise.resolve({ ...input });
      }),
    });

    const formData = new FormData();
    formData.append("foo", "bar");
    const output = await serverAction(idle, formData);
    expect(output).toEqual({ status: "success", data: { foo: "bar" } });
  });

  it("should convert parsing errors into field errors", async () => {
    const serverAction = defineFormAction({
      schema: z.object({
        foo: z.string(),
        bar: z.string().min(3),
      }),
      action: input => (async () => {
        return await Promise.resolve({ ...input });
      }),
    });

    const formData = new FormData();
    formData.append("bar", "ab");
    const output = await serverAction(idle, formData);
    expect(output).toEqual({
      status: "failure",
      fieldErrors: {
        foo: [{ code: "required" }],
        bar: [{ code: "too_small", params: { minimum: 3, origin: "string" } }],
      },
    });
  });

  it("should support async refinements", async () => {
    let checks = 0;
    const serverAction = defineFormAction({
      schema: z.object({
        email: z.string().refine(async email => {
          checks++;
          return await Promise.resolve(email !== "taken@example.com");
        }, { params: { customErrorCode: "taken" } }),
        age: z.number(),
        subscribe: z.boolean(),
      }),
      action: input => (async () => {
        return await Promise.resolve({ ...input });
      }),
    });

    const formData = new FormData();
    formData.append("email", "taken@example.com");
    formData.append("age", "30");
    formData.append("subscribe", "true");
    const output = await serverAction(idle, formData);
    expect(output).toEqual({ status: "failure", fieldErrors: { email: [{ code: "taken" }] } });
    expect(checks).toBe(1);
  });

  it("should keep repeated form data keys for array fields", async () => {
    const serverAction = defineFormAction({
      schema: z.object({
        tags: z.array(z.string()),
      }),
      action: input => (async () => {
        return await Promise.resolve(input.tags);
      }),
    });

    const formData = new FormData();
    formData.append("tags", "a");
    formData.append("tags", "b");
    const output = await serverAction(idle, formData);
    expect(output).toEqual({ status: "success", data: ["a", "b"] });
  });

  it("should handle display messages", async () => {
    const serverAction = defineFormAction({
      schema: z.object({
        foo: z.string(),
      }),
      action: input => (() => {
        if (input.foo !== "bar") {
          displayMessage("error", "UNKNOWN_ERROR");
        }
        return input.foo;
      }),
    });

    const formData = new FormData();
    formData.append("foo", "baz");
    const output = await serverAction(idle, formData);
    expect(output).toEqual({
      status: "failure",
      fieldErrors: {},
      message: { type: "error", text: "UNKNOWN_ERROR" },
    });
  });

  it("should throw unknown errors", async () => {
    const serverAction = defineFormAction({
      schema: z.object({
        foo: z.string(),
      }),
      action: input => (() => {
        if (input.foo !== "bar") {
          throw new Error("Unknown error");
        }
      }),
    });

    const formData = new FormData();
    formData.append("foo", "baz");
    await expect(serverAction(idle, formData)).rejects.toThrow("Unknown error");
  });
});
