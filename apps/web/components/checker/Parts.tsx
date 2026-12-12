// Small building blocks shared by the checker components.
import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";
import { TONE_CLASS, type Tone } from "./rating";

// A white card with a soft shadow.
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-4 rounded-card bg-white p-5 shadow-soft sm:p-7 ${className}`}>{children}</div>
  );
}

// Shared look of the text fields: pill borders, light-blue focus halo.
export const FIELD =
  "w-full min-w-0 border border-black bg-white px-[22px] text-base text-black outline-none focus:ring-4 focus:ring-brand aria-[invalid=true]:border-danger-fg disabled:opacity-60";

// An inline message under a field.
export function FieldError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-center gap-2 text-sm font-medium leading-snug text-danger-fg">
      <CircleAlert size={16} strokeWidth={1.75} aria-hidden="true" />
      {children}
    </div>
  );
}

// The icon that goes with each tone. Meaning is never colour alone.
export function ToneIcon({ tone, size = 20 }: { tone: Tone; size?: number }) {
  const props = { size, strokeWidth: 1.75, "aria-hidden": true as const, className: "shrink-0" };
  switch (tone) {
    case "safe":
      return <CircleCheck {...props} />;
    case "caution":
      return <TriangleAlert {...props} />;
    case "danger":
      return <OctagonAlert {...props} />;
    default:
      return <Info {...props} />;
  }
}

// A coloured box with an icon, a title and optional detail.
export function Notice({
  tone,
  title,
  children,
}: {
  tone: Tone;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={`flex items-start gap-3.5 rounded-banner px-5 py-[18px] ${TONE_CLASS[tone]}`}>
      <span className="mt-px">
        <ToneIcon tone={tone} size={22} />
      </span>
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[17px] font-semibold leading-snug">{title}</span>
        {children}
      </div>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="text-[13px] font-semibold uppercase leading-none tracking-[0.08em]">{children}</span>;
}
