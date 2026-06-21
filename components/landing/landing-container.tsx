import type { ReactNode } from "react";

export function LandingContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[1280px] px-6 ${className}`}>
      {children}
    </div>
  );
}
