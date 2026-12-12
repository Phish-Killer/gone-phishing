// Landing hero art: a faded email with three floating result cards, showing
// what the app tells you. Sample content only (.example address).
import { OctagonAlert, ShieldCheck, TriangleAlert } from "lucide-react";

const CARD = "relative z-[2] flex max-w-[72%] flex-col gap-1.5 rounded-banner px-4 py-3.5 shadow-float";
const LINE = "text-xs leading-normal text-black/40";

export default function HeroIllustration() {
  return (
    <div
      role="img"
      aria-label="Example of an email analysis result"
      className="relative flex flex-col gap-3.5 overflow-hidden rounded-panel bg-brand px-5 py-7"
    >
      <div className="absolute inset-x-[10%] bottom-14 top-14 flex flex-col overflow-hidden rounded-banner bg-white/60 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.15)]">
        <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-black/10 px-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-black/15" />
          ))}
        </div>
        <div className="flex flex-col gap-2 px-[18px] py-4">
          <div className={LINE}>From: Account Team &lt;support@secure-account-alerts.example&gt;</div>
          <div className={`${LINE} border-b border-black/10 pb-2`}>
            Subject: Action required: your account will be closed
          </div>
          <div className={`${LINE} text-[13px]`}>
            Dear customer, we noticed unusual activity. Verify your account within 24 hours or it will be
            permanently closed.
          </div>
          <div className={`${LINE} text-[13px] underline`}>Verify my account</div>
        </div>
      </div>

      <div className={`${CARD} mr-[4%] self-end bg-danger-bg text-danger-fg`}>
        <div className="flex items-center gap-2 text-sm font-semibold leading-tight tracking-[0.04em]">
          <OctagonAlert size={18} strokeWidth={1.75} aria-hidden="true" />
          DO NOT OPEN
        </div>
        <div className="text-[13px] leading-snug">Verdict: Likely Phishing</div>
      </div>

      <div className={`${CARD} mt-[18%] self-start bg-white text-black`}>
        <div className="flex items-center gap-2 text-sm font-semibold leading-tight">
          <TriangleAlert size={18} strokeWidth={1.75} className="text-danger-strong" aria-hidden="true" />
          Pressure to act fast
        </div>
        <div className="text-[13px] leading-snug">The email threatens to close your account within 24 hours.</div>
        <span className="mt-0.5 self-start rounded-full bg-danger-bg px-2.5 py-[3px] text-xs font-medium leading-snug text-danger-strong">
          High
        </span>
      </div>

      <div className={`${CARD} mt-[6%] self-end border border-safe-border bg-safe-surface text-safe-fg`}>
        <div className="flex items-center gap-2 text-sm font-semibold leading-tight">
          <ShieldCheck size={18} strokeWidth={1.75} aria-hidden="true" />
          Recommended action
        </div>
        <div className="text-[13px] leading-snug">
          Don&apos;t click the link. Delete the email, or contact the company through its official website.
        </div>
      </div>
    </div>
  );
}
