import { describe, it, expect } from "vitest";
import { slugify, normalizeQuestion } from "@/lib/utils";

describe("Utilities", () => {
  it("slugifies text", () => {
    expect(slugify("Iron Man")).toBe("iron-man");
    expect(slugify("Hello, World!")).toBe("hello-world");
  });

  it("normalizes questions", () => {
    expect(normalizeQuestion("Is your character REAL?")).toBe(
      "is your character real"
    );
  });
});

describe("Validation", () => {
  it("validates answer values", async () => {
    const { answerSchema } = await import("@/lib/validation/schemas");
    const result = answerSchema.safeParse({
      gameId: "abc",
      questionId: "q1",
      value: "yes",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid answer values", async () => {
    const { answerSchema } = await import("@/lib/validation/schemas");
    const result = answerSchema.safeParse({
      gameId: "abc",
      questionId: "q1",
      value: "maybe",
    });
    expect(result.success).toBe(false);
  });
});
