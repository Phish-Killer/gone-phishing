import type { FormEvent, RefObject } from "react";
import Button from "../ui/Button";
import { FIELD, FieldError, Panel } from "./Parts";

export default function EmailForm({
  sender,
  body,
  onSender,
  onBody,
  onSubmit,
  busy,
  error,
  formRef,
}: {
  sender: string;
  body: string;
  onSender: (value: string) => void;
  onBody: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
  error: string | null;
  formRef?: RefObject<HTMLFormElement | null>;
}) {
  return (
    <Panel>
      <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-2.5">
          <label htmlFor="email-input" className="text-[15px] font-medium">
            Sender address (optional)
          </label>
          <input
            id="email-input"
            type="email"
            placeholder="name@example.com"
            spellCheck={false}
            value={sender}
            onChange={(e) => onSender(e.target.value)}
            disabled={busy}
            className={`${FIELD} h-[52px] rounded-full`}
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <label htmlFor="email-body" className="text-[15px] font-medium">
            Paste the email contents
          </label>
          <textarea
            id="email-body"
            rows={9}
            value={body}
            onChange={(e) => onBody(e.target.value)}
            disabled={busy}
            aria-invalid={Boolean(error)}
            className={`${FIELD} min-h-[200px] resize-y rounded-card py-4`}
          />
          {error && <FieldError>{error}</FieldError>}
        </div>

        <div>
          <Button type="submit" size="lg" disabled={busy} className="max-sm:w-full">
            {busy ? "Analyzing…" : "Analyze Email with AI"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
