// The AI analysis, in this order: "AI Analysis" title, a Safety Rating bar,
// Verdict, Summary (each a header bar with its text below), then "Expand for more info" holding Reasons for Assessment,
// Recommended Action and Limitations.
import { Panel, SectionLabel, ToneIcon } from "./Parts";
import { TONE_CLASS, ratingState, severityStyle } from "./rating";
import type { EmailAnalysis } from "./types";

export default function EmailResult({ analysis }: { analysis: EmailAnalysis }) {
  const rating = ratingState(analysis.safety_rating);
  const action = analysis.recommended_action;
  const reasons = (analysis.reasons ?? []).slice(0, 3);
  const limitations = analysis.limitations ?? [];

  return (
    <Panel className="gap-6">
      <h3 className="m-0 text-2xl font-semibold leading-tight">AI Analysis</h3>

      <div
        className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-banner px-5 py-[18px] ${TONE_CLASS[rating.tone]}`}
      >
        <span className="flex items-center gap-3">
          <ToneIcon tone={rating.tone} size={22} />
          <SectionLabel>Safety Rating</SectionLabel>
        </span>
        <span className="text-xl font-semibold leading-tight" data-testid="safety-rating">
          {rating.label}
        </span>
      </div>

      {analysis.verdict && (
        <section className="flex flex-col gap-3">
          <div className="rounded-banner bg-neutral-bg px-5 py-3 text-center">
            <SectionLabel>Verdict</SectionLabel>
          </div>
          <p className="m-0 text-base leading-[1.55]">{analysis.verdict}</p>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="rounded-banner bg-neutral-bg px-5 py-3 text-center">
          <SectionLabel>Summary</SectionLabel>
        </div>
        <p className="m-0 text-base leading-[1.55] [text-wrap:pretty]">{analysis.summary}</p>
      </section>

      <details className="rounded-banner border border-black/15 px-5 py-3.5">
        <summary className="cursor-pointer text-[15px] font-medium">Expand for more info</summary>

        <div className="mt-5 flex flex-col gap-6 pb-1.5">
          {reasons.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionLabel>Reasons for Assessment</SectionLabel>
              {reasons.map((reason, index) => {
                const severity = severityStyle(reason.severity);
                return (
                  <div
                    key={index}
                    className="flex items-start justify-between gap-4 rounded-banner border border-black/15 px-5 py-4"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-base font-medium leading-snug">{reason.title}</span>
                      <span className="text-sm leading-[1.45] [text-wrap:pretty]">{reason.description}</span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium leading-snug ${severity.className}`}
                    >
                      {severity.label}
                    </span>
                  </div>
                );
              })}
            </section>
          )}

          {action?.action && (
            <section className="flex flex-col gap-3">
              <SectionLabel>Recommended Action</SectionLabel>
              <div className="flex flex-col gap-2 rounded-banner border border-black px-5 py-[18px]">
                <span className="text-base leading-[1.55]">{action.action}</span>
                {action.description && (
                  <span className="text-sm leading-[1.45] [text-wrap:pretty]">{action.description}</span>
                )}
              </div>
            </section>
          )}

          {limitations.length > 0 && (
            <section className="flex flex-col gap-3">
              <SectionLabel>Limitations</SectionLabel>
              <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-[1.45]">
                {limitations.map((limitation, index) => (
                  <li key={index}>{limitation}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </details>
    </Panel>
  );
}
