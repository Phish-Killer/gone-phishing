// Re-exports the auth/identity layer: Auth.js handlers plus currentUserId(),
// which reads the signed-in user's id from the session.
export { currentUserId } from "./current-user";
export { handlers, auth, signIn, signOut } from "./auth";