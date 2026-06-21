import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TanyaJurnal - Research OS untuk Peneliti Indonesia",
  description:
    "Kelola riset Anda secara berkelanjutan: simpan paper penting, lanjutkan pencarian, dan bangun memori riset dalam satu workspace.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
