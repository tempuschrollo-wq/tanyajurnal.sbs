import type { Metadata } from "next";
import { jetbrainsMono, spaceGrotesk } from "@/lib/fonts";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TanyaJurnal | Research OS untuk Peneliti Indonesia",
  description:
    "Kelola riset Anda secara berkelanjutan: simpan paper penting, lanjutkan pencarian, dan bangun memori riset dalam satu workspace.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${spaceGrotesk.className} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
