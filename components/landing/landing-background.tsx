export function LandingBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="lj-page-radial absolute inset-0" />
      <div className="lj-dot-grid absolute inset-0 opacity-[0.35] dark:opacity-[0.22]" />
      <div className="lj-glow lj-glow-a absolute -left-32 top-20 h-[420px] w-[420px] rounded-full" />
      <div className="lj-glow lj-glow-b absolute -right-24 bottom-10 h-[360px] w-[360px] rounded-full" />
    </div>
  );
}
