import { describe, it, expect } from "vitest";
import { buildStoryPrompt, MAX_CONTEXT_LEN } from "@/lib/story";

describe("buildStoryPrompt", () => {
  it("includes the place and destination", () => {
    const prompt = buildStoryPrompt({
      place: "Fushimi Inari",
      destination: "Kyoto",
      context: "A shrine of a thousand gates",
    });
    expect(prompt).toContain("Fushimi Inari");
    expect(prompt).toContain("in Kyoto");
    expect(prompt).toContain("thousand gates");
  });

  it("supplies a default context when none is given", () => {
    const prompt = buildStoryPrompt({ place: "Somewhere", destination: "", context: "" });
    expect(prompt).toContain("a place of cultural significance");
  });

  it("caps context length", () => {
    const prompt = buildStoryPrompt({
      place: "P",
      destination: "D",
      context: "x".repeat(2000),
    });
    // The overall prompt should not carry the full oversized context.
    expect(prompt.length).toBeLessThan(MAX_CONTEXT_LEN + 200);
  });
});
