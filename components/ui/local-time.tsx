"use client";

import { useEffect, useState } from "react";
import { formatDate, formatDateTime } from "@/lib/date";

/**
 * Menampilkan timestamp absolut mengikuti zona waktu VIEWER.
 *
 * Strategi anti-hydration-mismatch:
 * - Render awal (SSR + paint pertama di client) memakai default WIB sehingga
 *   markup server & client identik → tidak ada warning hydration.
 * - Setelah mount, di-format ulang dengan zona waktu asli browser. Untuk
 *   pengguna WIB hasilnya sama (tanpa kedip); pengguna zona lain melihat waktu
 *   lokalnya.
 */
export function LocalTime({
  date,
  mode = "datetime",
  className,
}: {
  date: Date | string;
  mode?: "datetime" | "date";
  className?: string;
}) {
  const format = mode === "date" ? formatDate : formatDateTime;
  const iso = new Date(date).toISOString();

  const [text, setText] = useState(() => format(date));

  useEffect(() => {
    const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setText(format(date, { timeZone: localTimeZone }));
  }, [date, mode, format]);

  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {text}
    </time>
  );
}
