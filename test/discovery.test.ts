import { describe, it, expect } from "vitest";
import {
  clampRequest,
  buildUserPrompt,
  safeParse,
  asPlaces,
  normalizeResult,
  MAX_DESTINATION_LEN,
  MAX_INTERESTS,
  MAX_DAYS,
} from "@/lib/discovery";

describe("clampRequest", () => {
  it("trims and caps the destination length", () => {
    const long = "x".repeat(500);
    const out = clampRequest({ destination: `  ${long}  ` });
    expect(out.destination.length).toBe(MAX_DESTINATION_LEN);
  });

  it("caps the number of interests", () => {
    const interests = Array.from({ length: 30 }, (_, i) => `interest ${i}`);
    expect(clampRequest({ destination: "Kyoto", interests }).interests.length).toBe(MAX_INTERESTS);
  });

  it("drops non-string interests", () => {
    const out = clampRequest({
      destination: "Kyoto",
      // @ts-expect-error deliberately malformed input
      interests: ["Food", 42, null, "History"],
    });
    expect(out.interests).toEqual(["Food", "History"]);
  });

  it("clamps days into range and rounds", () => {
    expect(clampRequest({ destination: "Kyoto", days: 0 }).days).toBe(1);
    expect(clampRequest({ destination: "Kyoto", days: 100 }).days).toBe(MAX_DAYS);
    expect(clampRequest({ destination: "Kyoto", days: 3.7 }).days).toBe(4);
  });

  it("defaults style to Balanced", () => {
    expect(clampRequest({ destination: "Kyoto" }).style).toBe("Balanced");
  });
});

describe("buildUserPrompt", () => {
  it("includes destination and joined interests", () => {
    const prompt = buildUserPrompt({
      destination: "Kyoto",
      interests: ["Food", "Craft"],
      style: "Relaxed",
      days: 2,
    });
    expect(prompt).toContain("Kyoto");
    expect(prompt).toContain("Food, Craft");
    expect(prompt).toContain("2 day(s)");
  });

  it("falls back when no interests are given", () => {
    const prompt = buildUserPrompt({ destination: "Kyoto", interests: [], style: "Balanced", days: 3 });
    expect(prompt).toContain("open to anything");
  });
});

describe("safeParse", () => {
  it("parses plain JSON", () => {
    expect(safeParse('{"a":1}')).toEqual({ a: 1 });
  });

  it("parses fenced JSON", () => {
    expect(safeParse('```json\n{"a":2}\n```')).toEqual({ a: 2 });
  });

  it("extracts JSON embedded in stray text", () => {
    expect(safeParse('Here you go: {"a":3} thanks')).toEqual({ a: 3 });
  });

  it("throws on non-JSON", () => {
    expect(() => safeParse("not json at all")).toThrow();
  });
});

describe("asPlaces", () => {
  it("returns an empty array for non-arrays", () => {
    expect(asPlaces(null)).toEqual([]);
    expect(asPlaces("nope")).toEqual([]);
  });

  it("filters out items without a name and coerces fields", () => {
    const out = asPlaces([
      { name: "  Temple  ", description: 5 },
      { tagline: "no name" },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].name).toBe("Temple");
    expect(out[0].description).toBe("5");
  });
});

describe("normalizeResult", () => {
  it("fills every section and uses the fallback destination", () => {
    const out = normalizeResult({}, "Fallback City");
    expect(out.destination).toBe("Fallback City");
    for (const key of ["attractions", "hiddenGems", "heritage", "experiences", "events"] as const) {
      expect(Array.isArray(out[key])).toBe(true);
    }
  });

  it("passes through provided data", () => {
    const out = normalizeResult(
      { destination: "Lisbon", attractions: [{ name: "Alfama" }] },
      "Fallback",
    );
    expect(out.destination).toBe("Lisbon");
    expect(out.attractions[0].name).toBe("Alfama");
  });
});
