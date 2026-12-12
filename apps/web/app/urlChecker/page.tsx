"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import EmailForm from "../../components/checker/EmailForm";
import EmailResult from "../../components/checker/EmailResult";
import History from "../../components/checker/History";
import LinkForm from "../../components/checker/LinkForm";
import LinkResult, { ErrorNotice } from "../../components/checker/LinkResult";
import type {
  ApiError,
  CheckResult,
  EmailAnalysis,
  HistoryState,
} from "../../components/checker/types";
import Tabs from "../../components/ui/Tabs";

// Change this to wherever your route.ts lives.
const ENDPOINT = "/api/urls";
const emailENDPOINT = "/api/emails";
const aiEmailENDPOINT = "/api/emailAI";
const historyENDPOINT = "/api/history";

// `field` marks a problem with what the user typed (shown under the field),
// as opposed to a failed request (shown as a card with "Try again").
type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; url: string; result: CheckResult }
  | { kind: "ai-result"; analysis: EmailAnalysis }
  | { kind: "error"; message: string; field?: boolean };

type Tab = "url" | "email";

//Url checker API call
export default function UrlChecker() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [activeTab, setActiveTab] = useState<Tab>("url");
  const [emailContent, setEmailContent] = useState("");

  const [email, setEmail] = useState("");
  const [history, setHistory] = useState<HistoryState>({ kind: "loading" });

  // Used by "Try again" to submit the form that failed.
  const urlForm = useRef<HTMLFormElement>(null);
  const emailForm = useRef<HTMLFormElement>(null);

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
      setStatus({ kind: "error", message: "Paste a link to check.", field: true });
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
        message: "Paste the email contents to analyze.",
        field: true,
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
    } catch {
      setStatus({
        kind: "error",
        message: "Couldn't reach the server. Try again.",
      });
    }
  }

  // A result or error belongs to the tab it came from, so switching tabs clears it.
  function changeTab(tab: Tab) {
    setActiveTab(tab);
    setStatus({ kind: "idle" });
  }

  const loading = status.kind === "loading";
  const fieldError = status.kind === "error" && status.field ? status.message : null;
  const requestError = status.kind === "error" && !status.field ? status.message : null;

  return (
    <main className="mx-auto flex w-full max-w-[760px] flex-col gap-[22px] px-4 pb-16 pt-5 sm:gap-7 sm:px-6 sm:pb-24 sm:pt-8 lg:max-w-[880px] 2xl:max-w-[1040px] 3xl:max-w-[1200px]">
      <div className="flex flex-col items-start gap-5">
        <h1 className="m-0 text-[clamp(36px,4vw,64px)] font-normal leading-[1.12] tracking-[-0.02em]">
          What do you want to <span className="bg-brand px-2 text-black box-decoration-clone">check?</span>
        </h1>
        <Tabs
          items={[
            { value: "url", label: "URL Checker" },
            { value: "email", label: "Email Checker" },
          ]}
          value={activeTab}
          onChange={changeTab}
        />
      </div>

      {activeTab === "url" && (
        <>
          <LinkForm
            formRef={urlForm}
            value={url}
            onChange={(value) => {
              setUrl(value);
              if (fieldError) setStatus({ kind: "idle" });
            }}
            onSubmit={handleSubmit}
            busy={loading}
            error={fieldError}
          />
          <div role="status" aria-live="polite" className="flex flex-col gap-[22px] empty:hidden sm:gap-7">
            {status.kind === "result" && <LinkResult result={status.result} />}
            {requestError && (
              <ErrorNotice message={requestError} onRetry={() => urlForm.current?.requestSubmit()} />
            )}
          </div>
        </>
      )}

      {activeTab === "email" && (
        <>
          <EmailForm
            formRef={emailForm}
            sender={email}
            body={emailContent}
            onSender={setEmail}
            onBody={(value) => {
              setEmailContent(value);
              if (fieldError) setStatus({ kind: "idle" });
            }}
            onSubmit={handleAIEmailSubmit}
            busy={loading}
            error={fieldError}
          />
          <div role="status" aria-live="polite" className="flex flex-col gap-[22px] empty:hidden sm:gap-7">
            {status.kind === "ai-result" && <EmailResult analysis={status.analysis} />}
            {requestError && (
              <ErrorNotice message={requestError} onRetry={() => emailForm.current?.requestSubmit()} />
            )}
          </div>
        </>
      )}

      <History state={history} />
    </main>
  );
}
