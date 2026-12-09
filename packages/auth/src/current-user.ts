// Resolves the signed-in user's database id from the Auth.js session.
// Identity comes from the session only; the client never supplies a user id.

import { auth } from "./auth";

// Returns the current user's id, or null when nobody is signed in.
export async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
