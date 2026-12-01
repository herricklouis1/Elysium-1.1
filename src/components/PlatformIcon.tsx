import type { Platform } from "@/lib/feed";

/** Small platform marks so viewers can tell where a video lives. */
export function PlatformIcon({ platform, className = "size-4" }: { platform: Platform; className?: string }) {
  if (platform === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-label="Instagram" role="img">
        <defs>
          <radialGradient id="ig-g" cx="30%" cy="107%" r="150%">
            <stop offset="0" stopColor="#fdf497" />
            <stop offset=".1" stopColor="#fdf497" />
            <stop offset=".5" stopColor="#fd5949" />
            <stop offset=".68" stopColor="#d6249f" />
            <stop offset="1" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-g)" />
        <rect x="6.5" y="6.5" width="11" height="11" rx="5.5" fill="none" stroke="#fff" strokeWidth="1.8" />
        <circle cx="17.2" cy="6.8" r="1.2" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-label="YouTube" role="img">
      <rect x="1.5" y="5" width="21" height="14" rx="4" fill="#FF0033" />
      <path d="M10 9v6l5.2-3z" fill="#fff" />
    </svg>
  );
}
