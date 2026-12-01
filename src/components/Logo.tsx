export function LogoMark({ className = "size-8" }: { className?: string }) {
  // A rising line breaking out of a laurel-ish arc: Elysium = finance paradise.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="ely-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--up)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#ely-g)" />
      <path d="M7 21.5l5.5-5.5 4 4L25 11.5" fill="none" stroke="#0b0b0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 11.5h5v5" fill="none" stroke="#0b0b0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[26px] leading-none tracking-tight">Elysium</span>
    </span>
  );
}
