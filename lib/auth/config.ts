import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
// MAGIC LINK (provider kedua, PRD V0) — siap diaktifkan:
//   1) `npm install nodemailer` (Email provider Auth.js v4 butuh nodemailer).
//   2) Uncomment import di bawah + blok EmailProvider di array `providers`.
//   3) Isi EMAIL_SERVER + EMAIL_FROM di .env.local (lihat .env.example).
// Sengaja dibiarkan nonaktif agar build & login Google jalan tanpa nodemailer.
// import EmailProvider from "next-auth/providers/email";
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
    // MAGIC LINK — uncomment setelah langkah di atas. Memakai tabel
    // verification_tokens (sudah ada) via DrizzleAdapter.
    // EmailProvider({
    //   server: process.env.EMAIL_SERVER ?? "",
    //   from: process.env.EMAIL_FROM ?? "",
    // }),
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
