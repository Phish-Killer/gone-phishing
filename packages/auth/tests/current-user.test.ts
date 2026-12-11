// currentUserId() must return exactly the id Auth.js puts on the session, and
// null when there is no session. The session lookup itself is mocked.
import { describe, it, expect, vi, beforeEach } from "vitest";

const authMock = vi.hoisted(() => vi.fn());
vi.mock("../src/auth", () => ({ auth: authMock }));

import { currentUserId } from "../src/current-user";

describe("currentUserId", () => {
  beforeEach(() => authMock.mockReset());

  it("returns the session user's id", async () => {
    authMock.mockResolvedValue({ user: { id: "user-123", name: "Ada" } });
    expect(await currentUserId()).toBe("user-123");
  });

  it("returns null when signed out", async () => {
    authMock.mockResolvedValue(null);
    expect(await currentUserId()).toBeNull();
  });

  it("returns null when the session has no user id", async () => {
    authMock.mockResolvedValue({ user: { name: "Ada" } });
    expect(await currentUserId()).toBeNull();
  });

  it("ignores client-supplied identity such as an x-user-id header or DEV_USER_ID", async () => {
    process.env.DEV_USER_ID = "someone-else";
    authMock.mockResolvedValue(null);
    expect(await currentUserId()).toBeNull();
    delete process.env.DEV_USER_ID;
  });
});
