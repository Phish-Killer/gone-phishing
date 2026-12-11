// The signed-in user's own check history.

import { currentUserId } from "@project/auth";
import { listChecks } from "@project/domain";
import { log } from "@project/log";

export async function GET() {
  try {
    const userId = await currentUserId();
    if (!userId) {
      return Response.json(
        { error: { code: "UNAUTHENTICATED", message: "Sign in to see your history." } },
        { status: 401 }
      );
    }
    return Response.json({ checks: await listChecks(userId) });
  } catch (err) {
    log.error({ err: String(err) }, "could not load history");
    return Response.json(
      { error: { code: "INTERNAL", message: "Could not load your history." } },
      { status: 500 }
    );
  }
}
