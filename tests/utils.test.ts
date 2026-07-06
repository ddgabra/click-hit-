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
