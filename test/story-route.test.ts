import { describe, it, expect, vi, beforeEach } from "vitest";

const createMock = vi.fn();

vi.mock("groq-sdk", () => ({
  default: class {
    chat = { completions: { create: createMock } };
    constructor(_opts: unknown) {}
  },
}));

import { POST } from "@/app/api/story/route";

function makeReq(body: unknown) {
  return new Request("http://localhost/api/story", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function* fakeStream() {
  yield { choices: [{ delta: { content: "Hello " } }] };
  yield { choices: [{ delta: { content: "world" } }] };
}

describe("POST /api/story", () => {
  beforeEach(() => {
    createMock.mockReset();
    process.env.GROQ_API_KEY = "test-key";
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns 500 when the API key is missing", async () => {
    delete process.env.GROQ_API_KEY;
    const res = await POST(makeReq({ place: "Fushimi Inari" }));
    expect(res.status).toBe(500);
  });

  it("returns 400 when place is missing", async () => {
    const res = await POST(makeReq({ destination: "Kyoto" }));
    expect(res.status).toBe(400);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("streams the narrative text on success", async () => {
    createMock.mockResolvedValue(fakeStream());
    const res = await POST(makeReq({ place: "Fushimi Inari", destination: "Kyoto" }));
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toBe("Hello world");
  });
});
