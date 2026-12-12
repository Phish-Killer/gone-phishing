import { RotateCw } from "lucide-react";
import Button from "../ui/Button";
import { Notice, Panel } from "./Parts";
import type { CheckResult } from "./types";

// A failed request: the server's own message, and a way to try again.
export function ErrorNotice({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Panel>
      <Notice tone="neutral" title={message}>
        <div className="mt-1.5">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
            Try again
          </Button>
        </div>
      </Notice>
    </Panel>
  );
}

function Domain({ children }: { children: string }) {
  return <code className="font-mono text-sm leading-normal [overflow-wrap:anywhere]">{children}</code>;
}

// FOUND in the database: danger. NOT FOUND is neutral grey, because
// "not in the database" never means "safe".
export default function LinkResult({ result }: { result: CheckResult }) {
  return (
    <Panel>
      {!result.checked ? (
        <Notice tone="neutral" title="We couldn't check this link.">
          <Domain>{result.domain}</Domain>
        </Notice>
      ) : result.found ? (
        <Notice tone="danger" title="FOUND">
          <p className="m-0 text-[15px] leading-snug">This site is in our phishing database. Don&apos;t open it.</p>
          <Domain>{result.domain}</Domain>
        </Notice>
      ) : (
        <Notice tone="neutral" title="NOT FOUND">
          <p className="m-0 text-[15px] leading-snug">Not in our database. That doesn&apos;t mean it&apos;s safe.</p>
          <Domain>{result.domain}</Domain>
        </Notice>
      )}
    </Panel>
  );
}
