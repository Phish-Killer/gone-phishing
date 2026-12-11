"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";

// Change this to wherever your route.ts lives.
const ENDPOINT = "/api/urls";
const emailENDPOINT = "/api/emails";
const aiEmailENDPOINT = "/api/emailAI";
const historyENDPOINT = "/api/history";

type HistoryEntry = {
  id: string;
  kind: "url" | "email";
  input: string;
  found: boolean | null;
  verdict: string | null;
  safetyRating: string | null;
  createdAt: string;
};

type HistoryState =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "error" }
  | { kind: "ready"; checks: HistoryEntry[] };

type CheckResult = {
  domain: string;
  checked: boolean;
  found: boolean;
};

type ApiError = {
  error: { code: string; message: string };
};

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; url: string; result: CheckResult }
  | { kind: "ai-result"; analysis: EmailAnalysis }
  | { kind: "error"; message: string };

interface EmailAnalysis {
  safety_rating: "HIGH" | "MEDIUM" | "LOW";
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

//Url checker API call
export default function UrlChecker() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [activeTab, setActiveTab] = useState<"url" | "email">("url");
  const [emailContent, setEmailContent] = useState("");

  const [email, setEmail] = useState("");
  const [history, setHistory] = useState<HistoryState>({ kind: "loading" });

  async function loadHistory() {
    try {
      const res = await fetch(historyENDPOINT);
      if (res.status === 401) return setHistory({ kind: "signed-out" });
      if (!res.ok) return setHistory({ kind: "error" });
      const data = await res.json();
      setHistory({ kind: "ready", checks: data.checks });
    } catch {
      setHistory({ kind: "error" });
    }
  }

  useEffect(() => {
    void loadHistory();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmed = url.trim();
    if (!trimmed) {
      setStatus({ kind: "error", message: "Enter a URL to check." });
      return;
    }

    setStatus({ kind: "loading" });

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const data: CheckResult | ApiError = await res.json();

      if (!res.ok || "error" in data) {
        const message =
          "error" in data ? data.error.message : "Something went wrong.";
        setStatus({ kind: "error", message });
        return;
      }

      setStatus({ kind: "result", url: trimmed, result: data });
      await loadHistory();
    } catch {
      setStatus({
        kind: "error",
        message: "Couldn't reach the server. Check your connection and try again.",
      });
    }
  }


  //Email checker api call 
  async function handleEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmed = email.trim();

    if (!trimmed) {
      setStatus({ kind: "error", message: "Enter a Email to check." });
      return;
    }
    setStatus({ kind: "loading" });

    try {
      const res = await fetch(emailENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const data: CheckResult | ApiError = await res.json();

      if (!res.ok || "error" in data) {
        const message =
          "error" in data ? data.error.message : "Something went wrong.";
        setStatus({ kind: "error", message });
        return;
      }

      setStatus({ kind: "result", url: trimmed, result: data });
    } catch {
      setStatus({
        kind: "error",
        message: "Couldn't reach the server. Check your connection and try again.",
      });
    }
  }

  //AI check api call 
  async function handleAIEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmed = emailContent.trim();

    if (!trimmed) {
      setStatus({
        kind: "error",
        message: "Paste an email body to analyze.",
      });
      return;
    }

    setStatus({ kind: "loading" });

    try {
      const res = await fetch(aiEmailENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed, sender: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          kind: "error",
          message: data.error?.message ?? "Something went wrong.",
        });
        return;
      }

      setStatus({
        kind: "ai-result",
        analysis: data.analysis,
      });
      await loadHistory();

      // We'll update the UI to display the AI analysis here.

    } catch {
      setStatus({
        kind: "error",
        message: "Couldn't reach the server. Try again.",
      });
    }
  }

  const loading = status.kind === "loading";

  return (
    <>

      <section style={styles.wrapper}>
        <div style={styles.tabs}>
          <button
            type="button"
            onClick={() => setActiveTab("url")}
            style={activeTab === "url" ? styles.activeTab : styles.tab}
          >
            URL Checker
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("email")}
            style={activeTab === "email" ? styles.activeTab : styles.tab}
          >
            Email Checker
          </button>
        </div>
        {activeTab === "url" && (
          <form onSubmit={handleSubmit} style={styles.form} noValidate>
            <label htmlFor="url-input" style={styles.label}>
              Check a URL
            </label>
            <div style={styles.row}>
              <input
                id="url-input"
                type="search"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                placeholder="https://example.com/page"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={loading}
                style={styles.input}
              />
              <button type="submit" disabled={loading} style={styles.button}>
                {loading ? "Checking…" : "Check URL"}
              </button>
            </div>
          </form>
        )}


        {activeTab === "email" && (
          <form onSubmit={handleAIEmailSubmit} style={styles.form} noValidate>
            <label htmlFor="email-input" style={styles.label}>
              Check an Email
            </label>

            <div style={styles.row}>
              <input
                id="email-input"
                type="email"
                placeholder="ExampleEmail@testsite.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                style={styles.input}
              />
            </div>

            <textarea
              placeholder="Paste the email contents here for AI analysis..."
              rows={8}
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
              style={styles.textarea}
            />

            <button type="submit" disabled={loading} style={styles.button}>
              {loading ? "Analyzing…" : "Analyze Email with AI"}
            </button>

            {status.kind === "ai-result" && (
              <div style={styles.analysis}>
                <h3>AI Analysis</h3>

                {/* Safety Rating */}
                <div style={styles.rating}>
                  <h4>Safety Rating</h4>
                  <span>{status.analysis.safety_rating}</span>
                </div>

                {/* Verdict */}
                <div>
                  <h4 style={styles.sectionHeader}>Verdict</h4>
                  <p>{status.analysis.verdict}</p>
                </div>

                {/* Summary */}
                <div>
                  <h4 style={styles.sectionHeader}>Summary</h4>
                  <p>{status.analysis.summary}</p>
                </div>

                {/* Expandable Information */}
                <details style={styles.details}>
                  <summary style={styles.expandSummary}>
                    Expand for more info
                  </summary>

                  {/* Reasons */}
                  <div>
                    <h4 style={styles.sectionHeader}>Reasons for Assessment</h4>

                    {status.analysis.reasons?.length > 0 ? (
                      status.analysis.reasons.map((reason, index) => (
                        <div key={index} style={styles.reason}>
                            <h5 style={styles.reasonTitle}>{reason.title}</h5>
                            <p style={styles.reasonDescription}>{reason.description}</p>
                            <span style={{
                              ...styles.severity,
                              ...(reason.severity === "HIGH" ? styles.highSeverity :
                                reason.severity === "MEDIUM" ? styles.mediumSeverity :
                                  styles.lowSeverity)
                            }}>
                              {reason.severity}
                            </span>
                          </div>
                      ))
                    ) : (
                      <p>No significant findings identified.</p>
                    )}
                  </div>

                  {/* Recommended Action */}
                  <div>
                    <h4 style={styles.sectionHeader}>Recommended Action</h4>
                    <h5>{status.analysis.recommended_action?.action}</h5>
                    <p>{status.analysis.recommended_action?.description}</p>
                  </div>

                  {/* Limitations */}
                  {status.analysis.limitations?.length > 0 && (
                    <div>
                      <h4 style={styles.sectionHeader}>Limitations</h4>
                      <ul>
                        {status.analysis.limitations.map((limitation, index) => (
                          <li key={index}>{limitation}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </details>
              </div>
            )}
          </form>
        )}




        <div role="status" aria-live="polite" style={styles.output}>
          {status.kind === "result" && (
            <p style={{ margin: 0 }}>
              {status.result.found ? (
                <>
                  <strong>{status.url}</strong> is in the database.
                </>
              ) : (
                <>
                  <strong>{status.url}</strong> is not in the database.
                </>
              )}{" "}
              <span style={styles.muted}>Domain: {status.result.domain}</span>
            </p>
          )}
          {status.kind === "error" && (
            <p style={{ margin: 0, color: "#b3261e" }}>{status.message}</p>
          )}
        </div>
        <div style={styles.historyBox}>
          <h2 style={styles.history}>History</h2>
          {history.kind === "loading" && <p style={styles.historyNote}>Loading…</p>}
          {history.kind === "signed-out" && (
            <p style={styles.historyNote}>
              <a href="/login">Sign in</a> to save your history.
            </p>
          )}
          {history.kind === "error" && (
            <p style={styles.historyNote}>Couldn&apos;t load your history.</p>
          )}
          {history.kind === "ready" && history.checks.length === 0 && (
            <p style={styles.historyNote}>No checks yet.</p>
          )}
          {history.kind === "ready" && history.checks.length > 0 && (
            <ul style={styles.historyList}>
              {history.checks.map((check) => (
                <li key={check.id} style={styles.historyItem}>
                  <span style={styles.historyInput}>
                    {check.input || "Email (no sender given)"}
                  </span>
                  {check.kind === "email" && (
                    <span>
                      {check.verdict} · {check.safetyRating}
                    </span>
                  )}
                  {check.found !== null && (
                    <span style={check.found ? styles.historyListed : styles.muted}>
                      {check.found ? "FOUND" : "NOT FOUND"}
                    </span>
                  )}
                  <time dateTime={check.createdAt} style={styles.muted}>
                    {new Date(check.createdAt).toLocaleString()}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}

const styles: Record<string, CSSProperties> = {
  wrapper: { maxWidth: "920px", margin: "2rem auto", padding: "0 1rem" },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    border: "2px solid grey",
    padding: "20px",
    borderRadius: "20px"
  },
  label: { fontWeight: 600 },
  row: { display: "flex", gap: "0.5rem" },
  input: {
    flex: 1,
    minWidth: 0,
    padding: "0.6rem 0.75rem",
    fontSize: "1rem",
    border: "1px solid currentColor",
    borderRadius: 6,
    background: "transparent",
    color: "inherit",
  },
  button: {
    padding: "0.6rem 1rem",
    fontSize: "1rem",
    fontWeight: 600,
    border: "1px solid currentColor",
    borderRadius: 6,
    background: "lightBlue",
    color: "inherit",
    cursor: "pointer",

  },
  output: { minHeight: "1.5rem", marginTop: "1rem" },
  muted: { opacity: 0.65 },
  history: { textAlign: "center", fontWeight: "600", paddingTop: "20px", paddingBottom: "10px", backgroundColor: "lightGrey", },
  historyBox: {
    height: "30vh",
    border: "2px solid grey",
    borderRadius: "20px",
    overflow: "auto",
  },
  historyNote: { textAlign: "center", padding: "0 1rem" },
  historyList: { listStyle: "none", margin: 0, padding: "0 1rem" },
  historyItem: { display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.4rem 0" },
  historyInput: { overflowWrap: "anywhere", flex: 1 },
  historyListed: { color: "#b3261e", fontWeight: 600 },
  tabs: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "1rem",
  },

  tab: {
    flex: 1,
    padding: "0.75rem",
    border: "1px solid grey",
    borderRadius: "10px",
    background: "transparent",
    cursor: "pointer",
  },

  activeTab: {
    flex: 1,
    padding: "0.75rem",
    border: "1px solid grey",
    borderRadius: "10px",
    background: "lightBlue",
    fontWeight: 600,
    cursor: "pointer",
  },
  textarea: {
    width: "100%",
    minHeight: "180px",
    padding: "0.75rem",
    fontSize: "1rem",
    border: "1px solid grey",
    borderRadius: "8px",
    background: "transparent",
    color: "inherit",
    resize: "vertical",
    fontFamily: "inherit",
    boxSizing: "border-box",
  },

  sectionHeader: {
    textAlign: "center",
    backgroundColor: "#E8EEF5",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "600",
    margin: "20px 0 12px",
    color: "#1e293b",
  },

  analysis: {
    marginTop: "1.5rem",
    padding: "1.5rem",
    border: "1px solid #d1d5db",
    borderRadius: "14px",
    backgroundColor: "#f8fafc",
    color: "#1e293b",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },

  rating: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1rem",
    borderRadius: "10px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
  },

  verdict: {
    fontWeight: 700,
    fontSize: "1.1rem",
  },

  reason: {
    padding: "1rem",
    marginTop: "0.75rem",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#1e293b",
  },

  recommended: {
    padding: "1rem",
    border: "1px solid #86efac",
    borderRadius: "10px",
    backgroundColor: "#f0fdf4",
    color: "#166534",
  },

  limitations: {
    padding: "1rem",
    border: "1px solid #fde68a",
    borderRadius: "10px",
    backgroundColor: "#fffbeb",
    color: "#92400e",
  },

  analysisHeading: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 700,
  },

  analysisSubheading: {
    marginBottom: "0.4rem",
    fontSize: "1rem",
    fontWeight: 650,
  },

  analyzeButton: {
    padding: "0.85rem 1.2rem",
    fontSize: "1rem",
    fontWeight: 650,
    border: "none",
    borderRadius: "9px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
    transition: "background-color 0.2s ease",
  },

  details: {
    marginTop: "16px",
    borderTop: "1px solid #ddd",
    paddingTop: "12px",
  },

  expandSummary: {
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
    color: "#2563eb",
    padding: "8px 0",
  },
  r: {
    backgroundColor: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "16px",
    marginBottom: "12px",
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04)",
  },

  reasonTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#1e293b",
    margin: "0 0 8px 0",
  },

  reasonDescription: {
    fontSize: "14px",
    lineHeight: "1.6",
    color: "#475569",
    margin: "0 0 12px 0",
  },

  severity: {
    display: "inline-block",
    fontSize: "11px",
    fontWeight: "700",
    padding: "4px 9px",
    borderRadius: "20px",
    letterSpacing: "0.4px",
  },

  highSeverity: {
    backgroundColor: "#fee2e2",
    color: "#b91c1c",
  },

  mediumSeverity: {
    backgroundColor: "#fef3c7",
    color: "#92400e",
  },

  lowSeverity: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },

};

