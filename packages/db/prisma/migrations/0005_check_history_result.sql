-- Whether the checked host was listed at the time. Null for entries saved
-- before the result was recorded.
ALTER TABLE "CheckHistory" ADD COLUMN "found" BOOLEAN;
