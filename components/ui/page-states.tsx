import Link from "next/link";
import type { ReactNode } from "react";

type EmptyStatePanelProps = {
  title: string;
  description: string;
  children?: ReactNode;
  /** `muted` = bg abu (search awal), `card` = bg putih dashed (default) */
  variant?: "card" | "muted";
};

export function EmptyStatePanel({
  title,
  description,
  children,
  variant = "card",
}: EmptyStatePanelProps) {
  return (
    <div
      className={`rounded-lg border border-dashed border-gray-300 p-10 sm:p-12 text-center ${
        variant === "muted" ? "bg-gray-50" : "bg-white"
      }`}
    >
      <p className="text-lg font-semibold text-gray-900 mb-2">{title}</p>
      <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
    </div>
  );
}

type ErrorStatePanelProps = {
  title: string;
  description: string;
  retryHref: string;
  retryLabel?: string;
};

export function ErrorStatePanel({
  title,
  description,
  retryHref,
  retryLabel = "Coba lagi",
}: ErrorStatePanelProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-1.5 text-sm leading-relaxed">{description}</p>
      <a
        href={retryHref}
        className="mt-4 inline-flex px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
      >
        {retryLabel}
      </a>
    </div>
  );
}

const btnPrimary =
  "inline-flex px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors";

const btnSecondary =
  "inline-flex px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors";

export function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={btnPrimary}>
      {children}
    </Link>
  );
}

export function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={btnSecondary}>
      {children}
    </Link>
  );
}

export function PrimarySubmitButton({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <button type="submit" className={`${btnPrimary} ${className}`}>
      {children}
    </button>
  );
}
