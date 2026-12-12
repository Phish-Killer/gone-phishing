// The signed-in user's past checks. The data and its loading, signed-out and
// error states come from the page (GET /api/history).
import Link from "next/link";
import { Clock } from "lucide-react";
import { Panel, ToneIcon } from "./Parts";
import { TONE_CLASS, formatWhen, historyInput, historyOutcome } from "./rating";
import type { HistoryEntry, HistoryState } from "./types";

function Message({ children }: { children: React.ReactNode }) {
  return (
    <Panel className="items-center gap-2.5 px-6 py-9 text-center text-base sm:p-9">
      <Clock size={24} strokeWidth={1.75} aria-hidden="true" />
      <span>{children}</span>
    </Panel>
  );
}

function Row({ item, first }: { item: HistoryEntry; first: boolean }) {
  const outcome = historyOutcome(item);
  const url = item.kind === "url";
  const shown = historyInput(item);
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-[18px] py-3.5 sm:grid-cols-[64px_minmax(0,1fr)_auto_140px] sm:gap-4 sm:px-6 sm:py-4 ${
        first ? "" : "border-t border-black/10"
      }`}
    >
      <span className="justify-self-start rounded-full px-2.5 py-[3px] text-xs font-medium leading-snug shadow-[inset_0_0_0_1px_#000]">
        {url ? "URL" : "Email"}
      </span>
      <span
        title={shown}
        className={`order-3 col-span-2 min-w-0 truncate sm:order-none sm:col-span-1 ${
          url || item.input?.trim() ? "font-mono text-sm leading-normal" : "text-sm"
        }`}
      >
        {shown}
      </span>
      <span className="order-4 col-span-2 inline-flex flex-wrap items-center gap-2.5 justify-self-start sm:order-none sm:col-span-1">
        <span
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-medium leading-snug ${TONE_CLASS[outcome.tone]}`}
        >
          <ToneIcon tone={outcome.tone} size={14} />
          {outcome.words}
        </span>
        {outcome.verdict && <span className="whitespace-nowrap text-sm">{outcome.verdict}</span>}
      </span>
      <time dateTime={item.createdAt} className="order-2 justify-self-end whitespace-nowrap text-sm sm:order-none">
        {formatWhen(item.createdAt)}
      </time>
    </li>
  );
}

export default function History({ state }: { state: HistoryState }) {
  return (
    <section className="flex flex-col gap-3.5" aria-labelledby="history-heading">
      <h2 id="history-heading" className="m-0 text-2xl font-medium leading-tight">
        History
      </h2>
      {state.kind === "loading" && <Message>Loading…</Message>}
      {state.kind === "signed-out" && (
        <Message>
          <Link href="/login" className="underline underline-offset-4">
            Sign in
          </Link>{" "}
          to save your history.
        </Message>
      )}
      {state.kind === "error" && <Message>Couldn&apos;t load your history.</Message>}
      {state.kind === "ready" && state.checks.length === 0 && <Message>Your past checks will appear here.</Message>}
      {state.kind === "ready" && state.checks.length > 0 && (
        <Panel className="gap-0 px-0 py-1.5 sm:p-0 sm:py-1.5">
          <ul className="m-0 list-none p-0">
            {state.checks.map((item, index) => (
              <Row key={item.id} item={item} first={index === 0} />
            ))}
          </ul>
        </Panel>
      )}
    </section>
  );
}
