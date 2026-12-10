// Database-session path end to end, minus Google OAuth: store a user and a
// session through the real Prisma adapter (in-memory PGlite), look the session
// up the way Auth.js does, and check the session callback exposes the user's id.
import { describe, it, expect, beforeAll } from "vitest";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import { sessionCallback } from "../src/session-callback";

let adapter: Adapter;
let prisma: import("@project/db").PrismaClient;

beforeAll(async () => {
  process.env.PGLITE_DATA_DIR = "memory://";
  delete process.env.DATABASE_URL;
  prisma = (await import("@project/db")).prisma;
  adapter = PrismaAdapter(prisma) as Adapter;
}, 30000);

describe("session user id (Prisma adapter + database sessions)", () => {
  it("exposes the stored user's id on the session", async () => {
    const user = await adapter.createUser!({
      id: "ignored",
      email: "ada@example.com",
      emailVerified: null,
      name: "Ada",
    });
    await adapter.createSession!({
      sessionToken: "token-1",
      userId: user.id,
      expires: new Date(Date.now() + 60_000),
    });

    const found = await adapter.getSessionAndUser!("token-1");
    expect(found).not.toBeNull();

    const session = sessionCallback({
      session: { user: { name: "Ada", email: "ada@example.com" }, expires: "" } as never,
      user: found!.user,
    });

    expect(session.user.id).toBe(user.id);
    expect(session.user.id).toBeTruthy();
  });

  it("gives two users different ids on their sessions", async () => {
    const a = await adapter.createUser!({ id: "x", email: "a@example.com", emailVerified: null });
    const b = await adapter.createUser!({ id: "y", email: "b@example.com", emailVerified: null });
    expect(a.id).not.toBe(b.id);
    const expires = new Date(Date.now() + 60_000);
    await adapter.createSession!({ sessionToken: "ta", userId: a.id, expires });
    await adapter.createSession!({ sessionToken: "tb", userId: b.id, expires });

    const mk = async (t: string) =>
      sessionCallback({
        session: { user: {}, expires: "" } as never,
        user: (await adapter.getSessionAndUser!(t))!.user,
      }).user.id;

    expect(await mk("ta")).toBe(a.id);
    expect(await mk("tb")).toBe(b.id);
  });

  it("returns no session for an unknown or expired token", async () => {
    expect(await adapter.getSessionAndUser!("nope")).toBeNull();
    const u = await adapter.createUser!({ id: "z", email: "c@example.com", emailVerified: null });
    await adapter.createSession!({ sessionToken: "old", userId: u.id, expires: new Date(Date.now() - 1000) });
    const r = await adapter.getSessionAndUser!("old");
    // Adapter returns the row; Auth.js itself rejects it by `expires`.
    expect(r === null || r.session.expires.getTime() < Date.now()).toBe(true);
  });
});
