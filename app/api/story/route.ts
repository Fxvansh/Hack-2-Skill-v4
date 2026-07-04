import { getGroqClient, hasApiKey, MODEL } from "@/lib/groq";
import { buildStoryPrompt, STORY_SYSTEM_PROMPT } from "@/lib/story";
import type { StoryRequest } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!hasApiKey()) {
    return new Response("Missing GROQ_API_KEY. Add it to your environment and redeploy.", {
      status: 500,
    });
  }

  let body: StoryRequest;
  try {
    body = (await req.json()) as StoryRequest;
  } catch {
    return new Response("Invalid request body.", { status: 400 });
  }

  if (!String(body.place ?? "").trim()) {
    return new Response("Missing place.", { status: 400 });
  }

  try {
    const groq = getGroqClient();
    const stream = await groq.chat.completions.create({
      model: MODEL,
      temperature: 0.9,
      max_completion_tokens: 900,
      stream: true,
      messages: [
        { role: "system", content: STORY_SYSTEM_PROMPT },
        { role: "user", content: buildStoryPrompt(body) },
      ],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) controller.enqueue(encoder.encode(text));
          }
        } catch (err) {
          console.error("story stream interrupted:", err);
          controller.enqueue(encoder.encode("\n\n(The story was interrupted. Try again.)"));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("story route failed:", err);
    return new Response("Couldn't load the story right now. Try again in a moment.", {
      status: 502,
    });
  }
}
