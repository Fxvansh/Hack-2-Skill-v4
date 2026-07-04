import { describe, it, expect } from "vitest";
import { hash, pickMotif, deriveScene, PALETTES } from "@/lib/illustration";

describe("hash", () => {
  it("is deterministic for the same input", () => {
    expect(hash("Kyoto")).toBe(hash("Kyoto"));
  });

  it("differs for different inputs", () => {
    expect(hash("Kyoto")).not.toBe(hash("Oaxaca"));
  });

  it("returns a non-negative 32-bit integer", () => {
    const h = hash("Varanasi");
    expect(Number.isInteger(h)).toBe(true);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThan(2 ** 32);
  });

  it("handles the empty string without throwing", () => {
    expect(() => hash("")).not.toThrow();
  });
});

describe("pickMotif", () => {
  it.each([
    ["Ancient Temple", "dome"],
    ["Grand Palace", "dome"],
    ["Observatory Tower", "spire"],
    ["Night Market", "roofs"],
    ["Street Food Alley", "roofs"],
    ["Summer Festival", "lanterns"],
    ["Riverside Walk", "path"],
    ["Pottery Workshop", "path"],
    ["Something Neutral", "none"],
    ["", "none"],
  ])("maps %s to %s", (category, expected) => {
    expect(pickMotif(category)).toBe(expected);
  });

  it("is case insensitive", () => {
    expect(pickMotif("TEMPLE")).toBe("dome");
  });
});

describe("deriveScene", () => {
  it("returns a palette from the known set", () => {
    const scene = deriveScene("Lisbon", "Market");
    expect(PALETTES).toContain(scene.palette);
  });

  it("is deterministic", () => {
    expect(deriveScene("Marrakech", "Souk")).toEqual(deriveScene("Marrakech", "Souk"));
  });

  it("keeps sun coordinates within the canvas", () => {
    for (const seed of ["a", "Tokyo", "long place name here", "x9"]) {
      const s = deriveScene(seed, "");
      expect(s.sunX).toBeGreaterThanOrEqual(48);
      expect(s.sunX).toBeLessThanOrEqual(348);
      expect(s.sunY).toBeGreaterThanOrEqual(34);
      expect(s.sunY).toBeLessThanOrEqual(56);
    }
  });

  it("derives the motif from the category", () => {
    expect(deriveScene("Some Shrine", "Shrine").motif).toBe("dome");
  });

  it("produces a stable svg id prefix", () => {
    expect(deriveScene("Kyoto", "Temple").id.startsWith("ill-")).toBe(true);
  });
});
