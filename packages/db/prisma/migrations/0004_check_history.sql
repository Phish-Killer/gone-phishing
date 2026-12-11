-- Store the URLs each signed-in user has checked. Separate from "URL" (the
-- phishing list), so user input is never reported as listed.
CREATE TABLE "CheckHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "input" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckHistory_pkey" PRIMARY KEY ("id")
);

-- Serve "this user's newest checks".
CREATE INDEX "CheckHistory_userId_createdAt_idx"
ON "CheckHistory"("userId", "createdAt");

ALTER TABLE "CheckHistory"
ADD CONSTRAINT "CheckHistory_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
