import type { StoryRequest } from "@/lib/types";

export const MAX_PLACE_LEN = 120;
export const MAX_CONTEXT_LEN = 600;

export const STORY_SYSTEM_PROMPT = `You are a travel writer with a gift for immersive, grounded storytelling.
Write a short second-person narrative (about 180-240 words) that drops the reader into a specific place.

Craft:
- Present tense, second person ("you"). Put the reader inside the scene.
- Lead with the senses: light, sound, smell, texture, the feel of the ground.
- Weave in one true piece of cultural or historical meaning, held lightly, never like a plaque.
- Be respectful of the culture. No exoticizing, no cliche, no purple prose.
- No headings, no lists, no meta commentary. Just the narrative.
- End on a small, quiet, specific image rather than a grand summary.`;

export function buildStoryPrompt(input: StoryRequest): string {
  const place = String(input.place ?? "").trim().slice(0, MAX_PLACE_LEN);
  const destination = String(input.destination ?? "").trim().slice(0, MAX_PLACE_LEN);
  const context = String(input.context ?? "").trim().slice(0, MAX_CONTEXT_LEN);

  return `Place: ${place}${destination ? ` in ${destination}` : ""}
Context: ${context || "a place of cultural significance"}

Write the immersive arrival narrative for this place.`;
}
