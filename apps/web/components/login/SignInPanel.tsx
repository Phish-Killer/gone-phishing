"use client";

import Link from "next/link";
import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { buttonClass } from "../ui/Button";

// The multicolour Google "G". Inline, so the page makes no external request.
function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" className="block">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

// `failed` is true when Auth.js sent the user back here with ?error=...
export default function SignInPanel({ failed = false }: { failed?: boolean }) {
  // Track the redirect to Google, and a failure to even start it.
  const [loading, setLoading] = useState(false);
  const [startFailed, setStartFailed] = useState(false);
  const showError = failed || startFailed;

  // Start the Google OAuth sign-in flow using Auth.js.
  async function handleGoogleLogin() {
    setLoading(true);
    setStartFailed(false);
    try {
      const { signIn } = await import("next-auth/react");

      // Send the user to the checker after successful sign-in.
      await signIn("google", { callbackUrl: "/urlChecker" });
    } catch {
      setLoading(false);
      setStartFailed(true);
    }
  }

  return (
    <div className="flex max-w-[480px] flex-col gap-7">
      <h1 className="m-0 text-[clamp(40px,5.2vw,64px)] font-normal leading-[1.1] tracking-[-0.02em]">
        Sign in to <span className="bg-brand px-2 text-black box-decoration-clone">check it out.</span>
      </h1>
      <p className="m-0 text-lg font-light leading-[1.55]">
        Look up suspicious links and analyze emails with your Google account.
      </p>

      <div className="flex flex-col items-start gap-3">
        {showError && (
          <div
            role="alert"
            className="flex w-full max-w-[360px] items-center gap-2.5 rounded-banner bg-danger-bg px-4 py-2.5 text-sm font-medium leading-snug text-danger-fg"
          >
            <TriangleAlert size={18} strokeWidth={1.75} aria-hidden="true" />
            Sign-in didn&apos;t work. Please try again.
          </div>
        )}
        {/* Google is the only sign-in method. */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          aria-busy={loading}
          className={`${buttonClass({ variant: "secondary", size: "lg", fullWidth: true })} max-w-[360px] gap-3 disabled:cursor-progress`}
        >
          <GoogleMark />
          {loading ? "Redirecting to Google…" : "Continue with Google"}
        </button>
        <span className="text-sm">No password needed.</span>
      </div>

      <Link href="/" className="self-start text-[15px] font-medium text-black underline underline-offset-4">
        Back to home
      </Link>
    </div>
  );
}
