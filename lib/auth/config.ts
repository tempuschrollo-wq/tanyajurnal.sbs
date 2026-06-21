import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import {
  users,
  accounts,
  sessions,
  verificationTokens,
} from "@/lib/db/schema";

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    // TODO: Tambah provider lain (GitHub, Email magic link, dll) bila diperlukan
  ],

  pages: {
    signIn: "/login",
    // TODO: Custom pages — signOut, error, verifyRequest, newUser
  },

  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
    // TODO: Callback signIn — batasi domain email, cek allowlist, dll
    // TODO: Callback redirect — handle callbackUrl setelah login
  },

  session: {
    strategy: "database",
    // TODO: Atur maxAge session & updateAge sesuai kebijakan keamanan
  },

  secret: process.env.NEXTAUTH_SECRET,
};
