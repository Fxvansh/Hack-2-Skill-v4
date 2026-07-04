import { describe, it, expect, vi, beforeEach } from "vitest";

const createMock = vi.fn();

vi.mock("groq-sdk", () => ({
  default: class {
    chat = { completions: { create: createMock } };
    constructor(_opts: unknown) {}
  },
}));

import { POST } from "@/app/api/discover/route";

function makeReq(body: unknown) {
  return new Request("http://localhost/api/discover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/discover", () => {
  beforeEach(() => {
    createMock.mockReset();
    process.env.GROQ_API_KEY = "test-key";
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns 500 when the API key is missing", async () => {
    delete process.env.GROQ_API_KEY;
    const res = await POST(makeReq({ destination: "Kyoto" }));
    expect(res.status).toBe(500);
  });

  it("returns 400 when the destination is empty", async () => {
    const res = await POST(makeReq({ destination: "   " }));
    expect(res.status).toBe(400);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("returns a normalized guide on success", async () => {
    createMock.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              destination: "Kyoto",
              summary: "Old capital.",
              attractions: [
                {
                  name: "Fushimi Inari",
                  tagline: "A thousand gates",
                  description: "Torii up the mountain.",
                  category: "Shrine",
                  bestTime: "Dawn",
                  insiderTip: "Go before sunrise.",
                },
              ],
              hiddenGems: [],
              heritage: [],
              experiences: [],
              events: [],
            }),
          },
        },
      ],
    });

    const res = await POST(
      makeReq({ destination: "Kyoto", interests: ["Food & markets"], style: "Balanced", days: 3 }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.destination).toBe("Kyoto");
    expect(data.attractions[0].name).toBe("Fushimi Inari");
    expect(Array.isArray(data.hiddenGems)).toBe(true);
    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it("returns 502 when the model call throws (e.g. rate limit)", async () => {
    createMock.mockRejectedValue(new Error("rate limit reached"));
    const res = await POST(makeReq({ destination: "Kyoto" }));
    expect(res.status).toBe(502);
    const data = await res.json();
    // Internal error text must not leak to the client.
    expect(JSON.stringify(data)).not.toContain("rate limit");
  });
});
