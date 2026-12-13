import { describe, it, expect, vi, beforeEach } from "vitest";

// POST /api/emailAI: what is saved to history. The AI service is replaced.

const create = vi.hoisted(() => vi.fn());
const recordEmailCheck = vi.hoisted(() => vi.fn());
const currentUserId = vi.hoisted(() => vi.fn());

vi.mock("openai", () => ({
  default: class {
    static APIError = class extends Error {};
    chat = { completions: { create } };
  },
}));
vi.mock("../../packages/auth/src/index", () => ({ currentUserId }));
vi.mock("@project/domain", async () => ({
  ParseEmail: (await import("../../packages/domain/src/schemas/email-parser")).ParseEmail,
  ParseEmailBody: (await import("../../packages/domain/src/schemas/email-body")).ParseEmailBody,
  recordEmailCheck,
}));

import { POST } from "../../apps/web/app/api/emailAI/route";

const analysis = { verdict: "Likely Phishing", safety_rating: "LOW", summary: "quotes SECRET-123" };
const post = (body: unknown) =>
  POST(new Request("http://localhost/api/emailAI", { method: "POST", body: JSON.stringify(body) }));

beforeEach(() => {
  create.mockReset();
  create.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(analysis) } }] });
  recordEmailCheck.mockReset();
  currentUserId.mockReset();
  currentUserId.mockResolvedValue("user-1");
});

describe("POST /api/emailAI history", () => {
  it("saves only the sender and the answer", async () => {
    await post({ body: "my password is SECRET-123", sender: "a@evil.com" });
    expect(recordEmailCheck).toHaveBeenCalledWith("user-1", "a@evil.com", "Likely Phishing", "LOW");
    expect(JSON.stringify(recordEmailCheck.mock.calls)).not.toContain("SECRET-123");
  });

  it("saves an empty sender when the address is not valid", async () => {
    await post({ body: "hello", sender: "not an address SECRET-123" });
    expect(recordEmailCheck).toHaveBeenCalledWith("user-1", "", "Likely Phishing", "LOW");
  });

  it("saves nothing when signed out", async () => {
    currentUserId.mockResolvedValue(null);
    const res = await post({ body: "hello" });
    expect(res.status).toBe(200);
    expect(recordEmailCheck).not.toHaveBeenCalled();
  });

  it("saves nothing when the analysis fails", async () => {
    create.mockImplementation(async () => {
      throw new Error("service down");
    });
    expect((await post({ body: "hello" })).status).toBe(500);
    expect(recordEmailCheck).not.toHaveBeenCalled();
  });

  it("still returns the analysis when saving fails", async () => {
    recordEmailCheck.mockImplementation(async () => {
      throw new Error("disk full");
    });
    expect((await post({ body: "hello" })).status).toBe(200);
  });
});
