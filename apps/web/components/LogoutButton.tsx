"use client";

import { useState } from "react";

export default function LogoutButton() {
  // Track whether the sign-out request is in progress.
  // This prevents the user from clicking the button multiple times.
  const [loading, setLoading] = useState(false);

  // Store an error message if sign-out fails.
  const [error, setError] = useState("");

  // Handle the sign-out process when the user clicks the button.
  async function handleLogout() {
    // Disable the button and clear any previous error.
    setLoading(true);
    setError("");

    try {
      // Import the Auth.js sign-out function when needed.
      const { signOut } = await import("next-auth/react");

      // End the current application session.
      // Redirect the user to the login page after signing out.
      await signOut({ callbackUrl: "/login" });
    } catch {
      // Display an error message if the sign-out request fails.
      setError("Unable to log out. Please try again.");

      // Enable the button again so the user can retry.
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      {/* Disable the button while the sign-out request is running. */}
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="rounded-lg border border-black bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {/* Update the button text based on the loading state. */}
        {loading ? "Signing out..." : "Sign out"}
      </button>

      {/* Only display the error message when sign-out fails. */}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}