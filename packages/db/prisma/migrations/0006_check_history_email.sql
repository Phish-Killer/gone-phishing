-- Let history hold AI email checks: the sender (in "input") and the answer.
-- The email text is never stored.
ALTER TABLE "CheckHistory"
ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'url',
ADD COLUMN "verdict" TEXT,
ADD COLUMN "safetyRating" TEXT;
