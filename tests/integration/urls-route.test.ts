import { describe, it, expect, vi, beforeEach } from "vitest";

// POST /api/urls: extracts the host, then reports whether it is in the database.

const isDomainInDatabase = vi.hoisted(() => vi.fn());
const recordCheck = vi.hoisted(() => vi.fn());
const currentUserId = vi.hoisted(() => vi.fn());

vi.mock("../../packages/auth/src/index", () => ({ currentUserId }));

vi.mock("@project/domain", async () => ({
  ParseUrl: (await import("../../packages/domain/src/schemas/url-parser")).ParseUrl,
  listURLs: vi.fn(),
  isDomainInDatabase,
  recordCheck,
}));

import { POST } from "../../apps/web/app/api/urls/route";

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/urls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );

beforeEach(() => {
  isDomainInDatabase.mockReset();
  isDomainInDatabase.mockResolvedValue(false);
  recordCheck.mockReset();
  currentUserId.mockReset();
  currentUserId.mockResolvedValue(null);
});

describe("POST /api/urls", () => {
  it("looks up the host and its parents, without path, port or query", async () => {
    isDomainInDatabase.mockResolvedValue(true);
    const res = await post({ url: "https://Login.Evil.com:8443/reset?user=1" });
    expect(await res.json()).toEqual({ domain: "login.evil.com", checked: true, found: true });
    expect(isDomainInDatabase).toHaveBeenCalledWith(["login.evil.com", "evil.com"]);
  });

  it("does not add subdomains or siblings", async () => {
    await post({ url: "https://docs.google.com/x" });
    expect(isDomainInDatabase).toHaveBeenCalledWith(["docs.google.com", "google.com"]);
    await post({ url: "https://evil.com" });
    expect(isDomainInDatabase).toHaveBeenLastCalledWith(["evil.com"]);
  });

  it("checks an IP address as it is", async () => {
    const res = await post({ url: "http://192.168.1.1/login" });
    expect(res.status).toBe(200);
    expect(isDomainInDatabase).toHaveBeenCalledWith(["192.168.1.1"]);
  });

  it("rejects a URL with no host without querying the database", async () => {
    const res = await post({ url: "mailto:a@evil.com" });
    expect(res.status).toBe(422);
    expect((await res.json()).error.code).toBe("DOMAIN_EXTRACTION_FAILED");
    expect(isDomainInDatabase).not.toHaveBeenCalled();
  });

  it("saves a signed-in user's input", async () => {
    currentUserId.mockResolvedValue("user-1");
    isDomainInDatabase.mockResolvedValue(true);
    await post({ url: "  https://Evil.com/Reset  " });
    expect(recordCheck).toHaveBeenCalledWith("user-1", "https://Evil.com/Reset", true);
  });

  it("saves nothing when signed out", async () => {
    await post({ url: "https://evil.com" });
    expect(recordCheck).not.toHaveBeenCalled();
  });

  it("still returns the result when saving fails", async () => {
    currentUserId.mockResolvedValue("user-1");
    recordCheck.mockImplementation(async () => {
      throw new Error("disk full");
    });
    const res = await post({ url: "https://fake.com" });
    expect(res.status).toBe(200);
  });

  it("hides raw errors when the lookup fails", async () => {
    isDomainInDatabase.mockImplementation(async () => {
      throw new Error("connection refused at 10.0.0.5");
    });
    const res = await post({ url: "https://fake.com" });
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe("INTERNAL");
    expect(JSON.stringify(body)).not.toContain("10.0.0.5");
  });
});
