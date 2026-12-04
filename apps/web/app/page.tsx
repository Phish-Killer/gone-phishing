import Link from "next/link";
import { auth } from "@project/auth";
import LogoutButton from "../components/LogoutButton";

// Render the page dynamically so it reflects the current session.
export const dynamic = "force-dynamic";

export default async function Home() {
  // Retrieve the current user's session on the server.
  // The session is null if the user is not signed in.
  const session = await auth();

  return (
    <main className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">Gone Phishing</h1>

        {/* Display different content based on the user's login status. */}
        {session?.user ? (
          <div className="mt-4 space-y-3">
            {/* Display the user's Google name, or email if the name is missing. */}
            <p className="text-sm text-neutral-600">
              Signed in as {session.user.name ?? session.user.email}
            </p>

            {/* Allow the authenticated user to sign out. */}
            <LogoutButton />
          </div>
        ) : (
          <div className="mt-4">
            {/* Direct unauthenticated users to the login page. */}
            <p className="mb-2">You are not signed in.</p>

            <Link href="/login" className="text-blue-600 underline">
              Go to Login
            </Link>
          </div>
        )}
      </header>

      {/* Display the welcome message and system health check. */}
      <section className="rounded-lg border border-neutral-200 bg-neutral-50 p-6">
        <p className="mb-4 text-neutral-600">
          Welcome to Gone Phishing!
        </p>

        {/* Keep the health endpoint accessible for development and testing. */}
        <a
          href="/api/health"
          className="text-blue-600 underline"
        >
          Check health &rarr;
        </a>
      </section>
    </main>
  );
}