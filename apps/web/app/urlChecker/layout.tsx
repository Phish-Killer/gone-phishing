import Link from "next/link";
import { auth } from "@project/auth";
import LogoutButton from "../../components/LogoutButton";

// Render dynamically so the bar reflects the current session.
export const dynamic = "force-dynamic";

// Shows who is signed in and a sign-out button above the checker.
export default async function UrlCheckerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        {session?.user ? (
          <>
            <p className="text-sm text-neutral-600">
              Signed in as {session.user.name ?? session.user.email}
            </p>
            <LogoutButton />
          </>
        ) : (
          <Link href="/login" className="text-sm text-blue-600 underline">
            Sign in to save your history
          </Link>
        )}
      </div>
      {children}
    </>
  );
}
