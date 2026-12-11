import { describe, it, expect, beforeAll, vi } from "vitest";

// Check history against a real (in-memory) database, through GET /api/history.

const currentUserId = vi.hoisted(() => vi.fn());
vi.mock("../../packages/auth/src/index", () => ({ currentUserId }));

type Domain = typeof import("@project/domain");
let domain: Domain;
let GET: typeof import("../../apps/web/app/api/history/route").GET;
let alice: string;
let bob: string;

beforeAll(async () => {
  process.env.PGLITE_DATA_DIR = "memory://";
  delete process.env.DATABASE_URL;
  const { prisma } = await import("@project/db");
  domain = await import("@project/domain");
  ({ GET } = await import("../../apps/web/app/api/history/route"));

  alice = (await prisma.user.create({ data: { email: "alice@example.com" } })).id;
  bob = (await prisma.user.create({ data: { email: "bob@example.com" } })).id;

  for (let i = 1; i <= 21; i++) {
    await prisma.checkHistory.create({
      data: { userId: alice, input: `https://a${i}.com`, createdAt: new Date(2026, 0, i) },
    });
  }
  await domain.recordCheck(bob, "https://bobs-site.com", true);
}, 30000);

const checksFor = async (userId: string) => {
  currentUserId.mockResolvedValue(userId);
  const res = await GET();
  expect(res.status).toBe(200);
  return (await res.json()).checks.map((c: { input: string }) => c.input);
};

describe("check history", () => {
  it("returns only the signed-in user's checks", async () => {
    expect(await checksFor(bob)).toEqual(["https://bobs-site.com"]);
    expect(await checksFor(alice)).not.toContain("https://bobs-site.com");
  });

  it("returns the result saved at the time of the check", async () => {
    currentUserId.mockResolvedValue(bob);
    const { checks } = await (await GET()).json();
    expect(checks[0].found).toBe(true);
  });

  it("returns an email check with the AI's answer", async () => {
    const { prisma } = await import("@project/db");
    const carol = (await prisma.user.create({ data: { email: "carol@example.com" } })).id;
    await domain.recordEmailCheck(carol, "a@evil.com", "Likely Phishing", "LOW");
    currentUserId.mockResolvedValue(carol);
    const { checks } = await (await GET()).json();
    expect(checks[0]).toMatchObject({
      kind: "email",
      input: "a@evil.com",
      verdict: "Likely Phishing",
      safetyRating: "LOW",
    });
  });

  it("returns the newest 20, newest first", async () => {
    const inputs = await checksFor(alice);
    expect(inputs).toHaveLength(20);
    expect(inputs[0]).toBe("https://a21.com");
    expect(inputs[19]).toBe("https://a2.com");
  });

  it("does not add a checked site to the phishing list", async () => {
    expect(await domain.isDomainInDatabase(["bobs-site.com"])).toBe(false);
  });

  it("answers 401 when signed out", async () => {
    currentUserId.mockResolvedValue(null);
    const res = await GET();
    expect(res.status).toBe(401);
    expect((await res.json()).error.code).toBe("UNAUTHENTICATED");
  });
});
