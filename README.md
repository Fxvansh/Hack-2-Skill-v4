# Wayfare

An AI cultural travel guide. Enter a destination and get attractions, hidden gems, heritage,
experiences, and recurring events, plus immersive streamed stories for any place. Everything is
generated live per request by **gpt-oss-120b on Groq**. No mock data, no web search.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui (hand-authored components)
- Groq SDK (`openai/gpt-oss-120b`) in serverless route handlers
- Structured JSON for discovery, token streaming for stories

## Run locally

```bash
npm install
cp .env.local.example .env.local   # then paste your Groq key
npm run dev
```

Open http://localhost:3000. Get a key at https://console.groq.com/keys.

## Environment

| Variable       | Required | Notes                                                        |
| -------------- | -------- | ------------------------------------------------------------ |
| `GROQ_API_KEY` | yes      | Server-only. Never exposed to clients.                       |
| `GROQ_MODEL`   | no       | Defaults to `openai/gpt-oss-120b`. Set `openai/gpt-oss-20b` for lower latency. |

## Tests

```bash
npm test              # run the suite once
npm run test:watch    # watch mode
npm run test:coverage # coverage on lib/
```

Vitest, fully offline. Groq is mocked, so tests never hit the API or your rate limit. They cover
the discovery parsing/normalization/clamping, the story prompt builder, the illustration hashing
and motif logic, and both API routes (success, missing key, bad input, model failure).

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel (framework auto-detects as Next.js).
3. Add `GROQ_API_KEY` under Project Settings -> Environment Variables.
4. Deploy.

Both API routes run on the Node.js runtime with `maxDuration = 60`. On the Hobby plan that's the
ceiling; if a generation ever times out, keep prompts tight or move to Pro.

## Where the AI lives

- `app/api/discover/route.ts` — structured cultural guide (JSON), parsed defensively.
- `app/api/story/route.ts` — immersive second-person narrative, streamed token by token.
- Prompts live at the top of each route. Tune them there.

## Notes

- With web search off, "Local events" reflects recurring festivals and seasonal rhythms from the
  model's knowledge, not live dated listings. Wire in an events source later if you need real dates.
- To add more shadcn components: `npx shadcn@latest add <name>`.
