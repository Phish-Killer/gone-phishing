-- Allow Google users to sign in without creating a username.
-- The existing unique constraint on userName remains unchanged.
ALTER TABLE "User"
ALTER COLUMN "userName" DROP NOT NULL;

-- Add profile fields required by the Auth.js Prisma Adapter.
ALTER TABLE "User"
ADD COLUMN "name" TEXT,
ADD COLUMN "email" TEXT,
ADD COLUMN "emailVerified" TIMESTAMP(3),
ADD COLUMN "image" TEXT;

-- Prevent multiple users from having the same email address.
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- Store external OAuth accounts linked to application users.
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- Prevent the same OAuth account from being linked more than once.
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key"
ON "Account"("provider", "providerAccountId");

-- Store database sessions for authenticated users.
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- Ensure each session token identifies exactly one session.
CREATE UNIQUE INDEX "Session_sessionToken_key"
ON "Session"("sessionToken");

-- Link OAuth accounts to their users.
-- Remove linked accounts automatically when a user is deleted.
ALTER TABLE "Account"
ADD CONSTRAINT "Account_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- Link sessions to their users.
-- Remove active sessions automatically when a user is deleted.
ALTER TABLE "Session"
ADD CONSTRAINT "Session_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;