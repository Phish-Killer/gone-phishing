import { auth } from "@project/auth";
import Header from "../../components/Header";
import PageShell from "../../components/PageShell";

// Render dynamically so the header reflects the current session.
export const dynamic = "force-dynamic";

// Shows who is signed in and a sign-out link above the checker.
export default async function UrlCheckerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  // A signed-in user with no name or email still gets a Sign out link.
  const user = session?.user ? (session.user.name ?? session.user.email ?? "Signed in") : null;

  return <PageShell header={<Header variant="app" user={user} />}>{children}</PageShell>;
}
