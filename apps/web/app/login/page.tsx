"use client";

export default function LoginPage() {
  // Start the Google OAuth sign-in flow using Auth.js.
  async function handleGoogleLogin() {
    const { signIn } = await import("next-auth/react");

  // Redirect the user to the checker page after successful sign-in.
  await signIn("google", { callbackUrl: "/urlChecker" });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm">

        {/* Display the application name and sign-in instructions. */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-black">
            Gone Phishing
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Sign in to your account
          </p>
        </div>

        {/* Google OAuth is the only supported login method for the MVP. */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full rounded-lg border border-gray-300 bg-white py-3 font-medium text-black transition hover:bg-gray-50"
        >
          Continue with Google
        </button>
      </div>
    </main>
  );
}