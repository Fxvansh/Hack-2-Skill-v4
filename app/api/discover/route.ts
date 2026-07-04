import { getGroqClient, hasApiKey, MODEL } from "@/lib/groq";
import {
  buildUserPrompt,
  clampRequest,
  normalizeResult,
  safeParse,
  SYSTEM_PROMPT,
} from "@/lib/discovery";
import type { DiscoverRequest } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!hasApiKey()) {
    return Response.json(
      { error: "Missing GROQ_API_KEY. Add it to your environment and redeploy." },
      { status: 500 },
    );
  }

  let raw: Partial<DiscoverRequest>;
  try {
    raw = (await req.json()) as Partial<DiscoverRequest>;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const request = clampRequest(raw);
  if (!request.destination) {
    return Response.json({ error: "Tell us where you're headed." }, { status: 400 });
  }

  try {
    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: MODEL,
      temperature: 0.8,
      max_completion_tokens: 6000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(request) },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const result = normalizeResult(safeParse(content), request.destination);
    return Response.json(result);
  } catch (err) {
    // Log detail server-side; never leak internal errors to the client.
    console.error("discover route failed:", err);
    return Response.json(
      { error: "Couldn't build your guide right now. Try again in a moment." },
      { status: 502 },
    );
  }
}
