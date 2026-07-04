import Groq from "groq-sdk";

// Configurable so you can drop to a faster/cheaper model without touching routes.
// e.g. set GROQ_MODEL=openai/gpt-oss-20b for lower latency.
export const MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";

export function hasApiKey(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

export function getGroqClient(): Groq {
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}
