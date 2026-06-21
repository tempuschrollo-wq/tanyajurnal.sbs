"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";

type UserMenuProps = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

/**
 * Menu user di header: avatar + nama, dengan dropdown berisi tombol Sign Out.
 *
 * Sengaja dibuat sebagai client component KECIL ,  hanya bagian interaktif ini
 * yang butuh state (buka/tutup dropdown) dan `signOut()`. Layout induk tetap
 * Server Component dan hanya mengoper data user dari session.
 */
export function UserMenu({ name, email, image }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName = name?.trim() || email?.split("@")[0] || "Pengguna";
  const initial = displayName.charAt(0).toUpperCase();

  // Tutup saat klik di luar atau menekan Escape.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- avatar OAuth eksternal, hindari konfigurasi domain next/image
          <img
            src={image}
            alt=""
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <span className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-semibold flex items-center justify-center">
            {initial}
          </span>
        )}
        <span className="text-sm font-medium text-gray-700 max-w-[10rem] truncate">
          {displayName}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white shadow-lg py-1 z-20"
        >
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900 truncate">
              {displayName}
            </p>
            {email && (
              <p className="text-xs text-gray-500 truncate">{email}</p>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}
