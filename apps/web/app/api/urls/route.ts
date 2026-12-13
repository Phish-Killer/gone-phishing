// URL endpoint. GET lists every stored URL, whether the user is signed in or
// not. POST reports whether a URL's host is in the database, and saves the check
// to the user's history when they are signed in.

import { currentUserId } from "@project/auth";
import { listURLs, isDomainInDatabase, recordCheck, ParseUrl } from "@project/domain";
import { log } from "@project/log";
import { getDomain } from "tldts";

export async function GET() {
  const urls = await listURLs();

  return Response.json({ urls });
}

// The URL's host first, then each parent up to its registrable domain:
// "https://mail.evil.com/x" -> ["mail.evil.com", "evil.com"]. Paths are not
// compared. IP addresses and single-label hosts have no parents.
function extractHosts(url: string): string[] | null {
  const host = new URL(url).hostname.replace(/\.$/, "");
  if (!host) return null;

  const registrable = getDomain(host);
  if (!registrable) return [host];

  const labels = host.split(".");
  const hosts: string[] = [];
  for (let i = 0; i < labels.length; i++) {
    const candidate = labels.slice(i).join(".");
    hosts.push(candidate);
    if (candidate === registrable) break;
  }
  return hosts;
}

// A failed save is logged and does not fail the check. The log names the kind of
// error only: its message can quote the URL, which may carry a reset token.
async function saveToHistory(input: string, found: boolean): Promise<void> {
  try {
    const userId = await currentUserId();
    if (userId) await recordCheck(userId, input, found);
  } catch (err) {
    log.error({ errorName: err instanceof Error ? err.constructor.name : typeof err }, "could not save check to history");
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: { code: "BAD_JSON", message: "Body must be valid JSON" } },
      { status: 400 }
    );
  }

  const parsed = ParseUrl.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: { code: "VALIDATION", message: parsed.error.issues[0]?.message ?? "Invalid input" } },
      { status: 400 }
    );
  }

  // Some valid URLs, such as "mailto:a@b.com", have no host.
  const hosts = extractHosts(parsed.data.url);
  if (!hosts) {
    return Response.json(
      { error: { code: "DOMAIN_EXTRACTION_FAILED", message: "Could not extract a domain from the provided url." } },
      { status: 422 }
    );
  }

  try {
    const found = await isDomainInDatabase(hosts);
    await saveToHistory(parsed.data.url, found);
    return Response.json({ domain: hosts[0], checked: true, found });
  } catch {
    return Response.json(
      { error: { code: "INTERNAL", message: "Could not check the database." } },
      { status: 500 }
    );
  }
}
