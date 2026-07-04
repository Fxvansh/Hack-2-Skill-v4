import type { DiscoverRequest, DiscoveryResult, Place } from "@/lib/types";

export const MAX_DESTINATION_LEN = 120;
export const MAX_INTERESTS = 12;
export const MAX_INTEREST_LEN = 40;
export const MIN_DAYS = 1;
export const MAX_DAYS = 21;

export const SYSTEM_PROMPT = `You are a seasoned local culture guide who has lived in cities across the world.
You help travelers go past the postcard version of a place and into its real cultural life.

Rules:
- Prioritize authenticity over popularity. Favor places with genuine cultural weight and local meaning.
- "Hidden gems" must be things a typical tourist would miss, not famous sights relabeled.
- Be specific and vivid, but do not invent precise operating hours, prices, or dated event listings.
  For events, describe recurring festivals, seasons, and cultural rhythms rather than exact dates.
- Be culturally respectful. Note etiquette where it matters.
- Every item must be real and well known enough to actually visit or experience.

Return ONLY a valid JSON object. No markdown, no commentary. Use exactly this shape:
{
  "destination": string,
  "summary": string,
  "attractions": Place[],
  "hiddenGems": Place[],
  "heritage": Place[],
  "experiences": Place[],
  "events": Place[]
}
Where each Place is:
{
  "name": string,
  "tagline": string,
  "description": string,
  "category": string,
  "bestTime": string,
  "insiderTip": string
}
Counts: attractions 4, hiddenGems 4, heritage 3, experiences 4, events 3.`;

/** Clamp and sanitize the incoming request so a caller can't blow up token usage. */
export function clampRequest(input: Partial<DiscoverRequest>): DiscoverRequest {
  const destination = String(input.destination ?? "")
    .trim()
    .slice(0, MAX_DESTINATION_LEN);

  const interests = (Array.isArray(input.interests) ? input.interests : [])
    .filter((i): i is string => typeof i === "string")
    .slice(0, MAX_INTERESTS)
    .map((i) => i.trim().slice(0, MAX_INTEREST_LEN))
    .filter(Boolean);

  const style = String(input.style ?? "Balanced").trim().slice(0, 40) || "Balanced";

  const rawDays = Number(input.days);
  const days = Number.isFinite(rawDays)
    ? Math.min(MAX_DAYS, Math.max(MIN_DAYS, Math.round(rawDays)))
    : 3;

  return { destination, interests, style, days };
}

export function buildUserPrompt(req: DiscoverRequest): string {
  return `Destination: ${req.destination}
Traveler interests: ${req.interests.length ? req.interests.join(", ") : "open to anything"}
Travel style: ${req.style}
Trip length: ${req.days} day(s)

Build the cultural guide as specified. Weight the recommendations toward the traveler's interests where you can, but always keep the guide grounded in what makes this specific place culturally distinct.`;
}

/** Parse model output that may be fenced, prefixed, or wrapped in stray text. */
export function safeParse(raw: string): unknown {
  const cleaned = raw
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error("Model did not return valid JSON.");
  }
}

function asPlace(x: Record<string, unknown>): Place {
  return {
    name: String(x?.name ?? "").trim(),
    tagline: String(x?.tagline ?? "").trim(),
    description: String(x?.description ?? "").trim(),
    category: String(x?.category ?? "").trim(),
    bestTime: String(x?.bestTime ?? "").trim(),
    insiderTip: String(x?.insiderTip ?? "").trim(),
  };
}

export function asPlaces(x: unknown): Place[] {
  if (!Array.isArray(x)) return [];
  return x.map((item) => asPlace(item as Record<string, unknown>)).filter((p) => p.name);
}

/** Coerce arbitrary parsed JSON into a well-formed DiscoveryResult. */
export function normalizeResult(parsed: unknown, fallbackDestination: string): DiscoveryResult {
  const obj = (parsed ?? {}) as Record<string, unknown>;
  return {
    destination: String(obj.destination ?? fallbackDestination),
    summary: String(obj.summary ?? ""),
    attractions: asPlaces(obj.attractions),
    hiddenGems: asPlaces(obj.hiddenGems),
    heritage: asPlaces(obj.heritage),
    experiences: asPlaces(obj.experiences),
    events: asPlaces(obj.events),
  };
}
