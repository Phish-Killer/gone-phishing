// Shapes the checker page gets back from the API routes.

// POST /api/urls
export type CheckResult = {
  domain: string;
  checked: boolean;
  found: boolean;
};

// Every API route reports errors in this one shape.
export type ApiError = {
  error: { code: string; message: string };
};

// POST /api/emailAI -> { analysis }
export interface EmailAnalysis {
  // One of "Safe to open", "Proceed with caution" or "Do not open" (any casing).
  // Typed as a string so an unexpected value renders neutral instead of crashing.
  safety_rating: string;
  verdict: "Legitimate" | "Suspicious" | "Likely Phishing";
  summary: string;
  reasons: {
    title: string;
    description: string;
    severity: "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL";
  }[];
  recommended_action: {
    action: string;
    description: string;
  };
  limitations: string[];
}

// GET /api/history -> { checks }
export type HistoryEntry = {
  id: string;
  kind: "url" | "email";
  input: string;
  found: boolean | null;
  verdict: string | null;
  safetyRating: string | null;
  createdAt: string;
};

export type HistoryState =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "error" }
  | { kind: "ready"; checks: HistoryEntry[] };
