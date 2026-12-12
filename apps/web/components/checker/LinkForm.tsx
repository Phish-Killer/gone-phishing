import type { FormEvent, RefObject } from "react";
import Button from "../ui/Button";
import { FIELD, FieldError, Panel } from "./Parts";

export default function LinkForm({
  value,
  onChange,
  onSubmit,
  busy,
  error,
  formRef,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
  error: string | null;
  formRef?: RefObject<HTMLFormElement | null>;
}) {
  return (
    <Panel>
      <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-2.5">
        <label htmlFor="url-input" className="text-[15px] font-medium">
          Paste a link
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            id="url-input"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder="https://"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={busy}
            aria-invalid={Boolean(error)}
            className={`${FIELD} h-14 flex-1 rounded-full`}
          />
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? "Checking…" : "Check URL"}
          </Button>
        </div>
        {error && <FieldError>{error}</FieldError>}
      </form>
    </Panel>
  );
}
