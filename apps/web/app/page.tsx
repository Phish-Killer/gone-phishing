import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@project/auth";

// Render the page dynamically so it reflects the current session.
export const dynamic = "force-dynamic";

// Landing page for signed-out visitors. Signed-in users never see it.
export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/urlChecker");

  return (
    <section className="space-y-6 text-center">
      <h1 className="text-3xl font-bold">Check a link or email before you click</h1>
      <p className="text-neutral-600">
        Paste a URL or an email and see whether it looks like phishing.
      </p>
      <div className="flex justify-center gap-3">
        <Link
          href="/login"
          className="rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800"
        >
          Try it out
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium hover:bg-gray-50"
        >
          Sign in
        </Link>
      </div>
    </section>
  );
}
