import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@project/db";
import { sessionCallback } from "./session-callback";

// Configure authentication using Google OAuth and database sessions.
export const { handlers, auth, signIn, signOut } = NextAuth({
  // Connect Auth.js to the existing PostgreSQL database through Prisma.
  adapter: PrismaAdapter(prisma),

  // Store user sessions in the database instead of using JWT sessions.
  session: {
    strategy: "database",
  },

  // Google OAuth is the only supported login method for the MVP.
  providers: [Google],

  // Expose the database user id on the session (see session-callback.ts).
  callbacks: { session: sessionCallback },
});