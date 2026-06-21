import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Menambahkan `id` ke `session.user`.
   * Memakai intersection dengan DefaultSession["user"] agar properti bawaan
   * (name, email, image) tetap terbawa tanpa perlu didefinisikan ulang.
   */
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}
