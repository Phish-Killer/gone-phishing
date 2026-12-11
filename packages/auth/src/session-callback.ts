// Auth.js `session` callback for database sessions. Kept in its own file so it
// can be tested without loading next-auth.

import type { Session, User } from "next-auth";

// Auth.js passes the stored user in; copy its id onto the session so server
// code can scope queries to the signed-in user.
export function sessionCallback({ session, user }: { session: Session; user: Pick<User, "id"> }): Session {
  if (session.user) session.user.id = user.id as string;
  return session;
}
