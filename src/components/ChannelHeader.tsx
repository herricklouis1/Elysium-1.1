import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Channel } from "@/lib/feed";
import { hueOf } from "@/lib/format";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { PlatformIcon } from "./PlatformIcon";

type Tab = "home" | "shorts" | "videos";

export function ChannelHeader({
  channel,
  shorts,
  videos,
  tab,
}: {
  channel: Channel;
  shorts: number;
  videos: number;
  tab: Tab;
}) {
  const h = hueOf(channel.id);
  const tabs: { key: Tab; label: string; href: string; show: boolean }[] = [
    { key: "home", label: "Home", href: `/c/${channel.slug}`, show: true },
    { key: "shorts", label: "Shorts", href: `/c/${channel.slug}/shorts`, show: shorts > 0 },
    { key: "videos", label: "Videos", href: `/c/${channel.slug}/videos`, show: videos > 0 },
  ];

  return (
    <header className="mx-auto max-w-[1280px] px-4 pt-4 md:px-8 md:pt-6">
      {/* Generated banner: creator-tinted gradient with a faint market chart */}
      <div
        className="relative h-28 overflow-hidden rounded-2xl sm:h-40 lg:h-52"
        style={{
          background: `radial-gradient(120% 140% at 15% 0%, hsl(${h} 55% 32%) 0%, transparent 60%), radial-gradient(90% 120% at 100% 100%, hsl(${(h + 40) % 360} 60% 22%) 0%, transparent 55%), #121218`,
        }}
      >
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 size-full opacity-40" aria-hidden>
          <path
            d={chartPath(channel.id)}
            fill="none"
            stroke={`hsl(${h} 80% 70%)`}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="absolute inset-0 bg-[linear-gradient(transparent_23px,rgb(255_255_255/0.04)_24px),linear-gradient(90deg,transparent_23px,rgb(255_255_255/0.04)_24px)] bg-[size:24px_24px]" />
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <Avatar channel={channel} size={128} className="hidden ring-4 ring-[var(--bg)] sm:block" />
        <div className="flex items-center gap-4 sm:block">
          <Avatar channel={channel} size={72} className="sm:hidden" />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{channel.name}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              <span className="font-semibold text-[var(--fg)]">{channel.handle}</span>
              {shorts > 0 && ` · ${shorts} short${shorts === 1 ? "" : "s"}`}
              {videos > 0 && ` · ${videos} video${videos === 1 ? "" : "s"}`}
              {` · ${channel.topic}`}
            </p>
            {channel.about && (
              <details className="group mt-2 max-w-2xl text-sm text-[var(--muted)]">
                <summary className="line-clamp-1 cursor-pointer list-none group-open:line-clamp-none">
                  {channel.about} <span className="font-semibold text-[var(--fg)] group-open:hidden">more</span>
                </summary>
              </details>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <FollowButton channelId={channel.id} />
              {(channel.platforms ?? ["youtube"]).includes("youtube") && (
                <a
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-semibold transition hover:bg-[var(--surface-3)]"
                >
                  <PlatformIcon platform="youtube" /> YouTube <ExternalLink className="size-3.5" />
                </a>
              )}
              {channel.instagram && (
                <a
                  href={`https://www.instagram.com/${channel.instagram}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-semibold transition hover:bg-[var(--surface-3)]"
                >
                  <PlatformIcon platform="instagram" /> Instagram <ExternalLink className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <nav className="no-scrollbar mt-6 flex gap-6 overflow-x-auto border-b border-[var(--border)]">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <Link
              key={t.key}
              href={t.href}
              className={`relative whitespace-nowrap pb-3 text-[15px] font-semibold transition ${tab === t.key ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"}`}
            >
              {t.label}
              {tab === t.key && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-[var(--fg)]" />}
            </Link>
          ))}
      </nav>
    </header>
  );
}

/** Deterministic random-walk "price chart" for a channel's banner. */
function chartPath(seed: string) {
  let s = 0;
  for (const ch of seed) s = (s * 33 + ch.charCodeAt(0)) >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  let y = 70;
  const pts: string[] = [];
  for (let x = 0; x <= 400; x += 8) {
    y = Math.max(12, Math.min(92, y + (rand() - 0.56) * 14));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
}
