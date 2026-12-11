// Database queries for a user's check history. Every query takes the user id
// from the session; never pass one supplied by a client.
import { prisma } from "@project/db";

const HISTORY_LIMIT = 20;

export async function recordCheck(userId: string, input: string, found: boolean): Promise<void> {
  await prisma.checkHistory.create({ data: { userId, input, found } });
}

export async function recordEmailCheck(
  userId: string,
  sender: string,
  verdict: string,
  safetyRating: string
): Promise<void> {
  await prisma.checkHistory.create({
    data: { userId, kind: "email", input: sender, verdict, safetyRating },
  });
}

// The user's newest checks first.
export async function listChecks(userId: string) {
  return prisma.checkHistory.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: HISTORY_LIMIT,
    select: {
      id: true,
      kind: true,
      input: true,
      found: true,
      verdict: true,
      safetyRating: true,
      createdAt: true,
    },
  });
}
