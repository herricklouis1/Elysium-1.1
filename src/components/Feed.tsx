"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Repeat,
  Check,
  Share2,
  Volume2,
  VolumeX,
  ListVideo,
} from "lucide-react";
import type { Item } from "@/lib/feed";
import { cleanTitle, compact, extractTags, platformName, shortThumb, sourceUrl, timeAgo, videoThumb } from "@/lib/format";
import { PlatformIcon } from "./PlatformIcon";
import { useSet } from "@/lib/store";
import { YouTubePlayer, type PlayerHandle, type PlayerInfo } from "./YouTubePlayer";
import { Avatar } from "./Avatar";

type Props = {
  items: Item[];
  startId?: string;
  /** Header shown at the top of the feed (tabs on the home feed, a back link on channel feeds). */
  header?: React.ReactNode;
  now: string;
  emptyState?: React.ReactNode;
};

export function Feed({ items, startId, header, now, emptyState }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const startIndex = Math.max(0, startId ? items.findIndex((v) => v.id === startId) : 0);
  const [active, setActive] = useState(startIndex);
  const [muted, setMuted] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);

  // Land on the requested video before first paint.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && startIndex > 0) el.scrollTop = startIndex * el.clientHeight;
  }, [startIndex]);

  // Track which slide is on screen.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-index]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items.length]);

  const go = useCallback(
    (delta: number) => {
      const el = scroller.current;
      if (!el) return;
      const next = Math.min(items.length - 1, Math.max(0, active + delta));
      el.scrollTo({ top: next * el.clientHeight, behavior: "smooth" });
    },
    [active, items.length],
  );

  // Keyboard: ↑/↓ or j/k to move, m to mute.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "m") {
        setMuted((m) => !m);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (!items.length) return <>{emptyState}</>;

  return (
    <div className="relative h-[var(--feed-h)] w-full bg-black md:bg-transparent">
      {header && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center pt-3 md:pt-4">
          <div className="pointer-events-auto">{header}</div>
        </div>
      )}

      <div
        ref={scroller}
        className="no-scrollbar h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain"
        aria-label="Shorts feed"
      >
        {items.map((item, i) => (
          <Slide
            key={item.id}
            index={i}
            item={item}
            now={now}
            isActive={i === active}
            mounted={Math.abs(i - active) <= 1}
            muted={muted}
            onToggleMute={() => setMuted((m) => !m)}
            autoScroll={autoScroll}
            onToggleAutoScroll={() => setAutoScroll((a) => !a)}
            onEnded={() => (autoScroll ? go(1) : undefined)}
          />
        ))}
      </div>

      {/* Desktop up/down buttons, like TikTok web */}
      <div className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        <button
          onClick={() => go(-1)}
          disabled={active === 0}
          className="grid size-12 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--fg)] transition hover:bg-[var(--surface-3)] disabled:opacity-30"
          aria-label="Previous video"
        >
          <ChevronUp className="size-6" />
        </button>
        <button
          onClick={() => go(1)}
          disabled={active === items.length - 1}
          className="grid size-12 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--fg)] transition hover:bg-[var(--surface-3)] disabled:opacity-30"
          aria-label="Next video"
        >
          <ChevronDown className="size-6" />
        </button>
      </div>
    </div>
  );
}

type SlideProps = {
  index: number;
  item: Item;
  now: string;
  isActive: boolean;
  mounted: boolean;
  muted: boolean;
  onToggleMute: () => void;
  autoScroll: boolean;
  onToggleAutoScroll: () => void;
  onEnded: () => void;
};

function Slide({
  index,
  item,
  now,
  isActive,
  mounted,
  muted,
  onToggleMute,
  autoScroll,
  onToggleAutoScroll,
  onEnded,
}: SlideProps) {
  const player = useRef<PlayerHandle>(null);
  const [paused, setPaused] = useState(false);
  const [info, setInfo] = useState<PlayerInfo>({});
  const [ready, setReady] = useState(false);
  const [burst, setBurst] = useState<{ x: number; y: number; k: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [stalled, setStalled] = useState(false);
  const [igOpen, setIgOpen] = useState(false);
  const isIG = item.platform === "instagram";
  const likes = useSet("likes");
  const tapTimer = useRef<number | null>(null);

  // Reset per-view state when the slide leaves the window or becomes active again
  // (adjusting state during render, not in an effect).
  const [prev, setPrev] = useState({ mounted, isActive });
  if (prev.mounted !== mounted || prev.isActive !== isActive) {
    setPrev({ mounted, isActive });
    if (!mounted) {
      setReady(false);
      setInfo({});
    }
    if (isActive) setPaused(false);
    else setIgOpen(false);
    setStalled(false);
  }

  // If the active video hasn't started after a while, offer YouTube as a way out.
  useEffect(() => {
    if (!isActive || ready || failed || isIG) return;
    const t = window.setTimeout(() => setStalled(true), 8000);
    return () => window.clearTimeout(t);
  }, [isActive, ready, failed, isIG]);

  // When a neighbour scrolls out of focus, rewind it so it starts fresh next time.
  useEffect(() => {
    if (mounted && !isActive) player.current?.seek(0);
  }, [isActive, mounted]);

  const togglePause = () => setPaused((p) => !p);

  // Single tap pauses, double tap likes (with a heart burst where you tapped).
  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (tapTimer.current) {
      window.clearTimeout(tapTimer.current);
      tapTimer.current = null;
      if (!likes.has(item.id)) likes.toggle(item.id);
      setBurst({ ...pos, k: Date.now() });
      return;
    }
    tapTimer.current = window.setTimeout(() => {
      tapTimer.current = null;
      if (isIG) setIgOpen(true);
      else togglePause();
    }, 240);
  };

  const progress = info.duration ? Math.min(1, (info.currentTime ?? 0) / info.duration) : 0;
  const { tickers, hashtags } = extractTags(`${item.title} ${item.description}`);

  return (
    <section
      data-index={index}
      className="relative flex h-[var(--feed-h)] snap-start snap-always items-center justify-center md:py-4"
    >
      <div className="relative flex h-full items-end md:gap-4">
        {/* The video frame */}
        <div className="relative h-full w-screen overflow-hidden bg-black md:aspect-[9/16] md:w-auto md:rounded-2xl md:shadow-2xl md:shadow-black/40">
          {/* Poster underneath the player so there's never a blank frame */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shortThumb(item)}
            alt=""
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Brand-new YouTube uploads sometimes lack a vertical thumbnail yet.
              const img = e.currentTarget;
              if (!isIG && !img.src.includes("hqdefault")) img.src = videoThumb(item.id);
            }}
            loading={index < 3 ? "eager" : "lazy"}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${ready && !failed ? "opacity-0" : "opacity-100"}`}
          />

          {!isIG && mounted && !failed && (
            <div
              className={`absolute left-1/2 top-1/2 aspect-[9/16] h-full min-w-full -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
            >
              <YouTubePlayer
                ref={player}
                videoId={item.id}
                title={item.title}
                playing={isActive && !paused}
                muted={muted}
                className="size-full"
                onInfo={(i) => {
                  setInfo((prev) => ({ ...prev, ...i }));
                  if (i.playerState === 1) setReady(true);
                }}
                onEnded={() => {
                  if (!isActive) return;
                  if (autoScroll) onEnded();
                  else {
                    player.current?.seek(0);
                    player.current?.play();
                  }
                }}
                onError={() => setFailed(true)}
              />
            </div>
          )}

          {/* Tap layer: captures taps and lets wheel/touch scroll the feed */}
          <div className="absolute inset-0 z-10 cursor-pointer" onClick={onTap} aria-hidden />

          {/* Instagram: cover + play button; tapping loads Instagram's own player in place */}
          {isIG && !igOpen && (
            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
              <div className="flex flex-col items-center gap-3">
                <div className="grid size-20 place-items-center rounded-full bg-black/45 backdrop-blur-sm">
                  <Play className="size-10 translate-x-0.5 fill-white text-white" />
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  <PlatformIcon platform="instagram" className="size-4" /> Tap to play Reel
                </span>
              </div>
            </div>
          )}
          {isIG && igOpen && isActive && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black">
              <iframe
                src={`https://www.instagram.com/reel/${item.shortcode}/embed/`}
                title={item.title}
                className="h-full w-full max-w-[540px] border-0 bg-white"
                allow="autoplay; encrypted-media; picture-in-picture; clipboard-write; web-share"
                allowFullScreen
              />
              <button
                onClick={() => setIgOpen(false)}
                className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/85"
              >
                Back to feed
              </button>
            </div>
          )}

          {failed && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-black/60 p-8 text-center">
              <div>
                <p className="mb-3 text-sm text-white/80">This video can&apos;t play here right now.</p>
                <a
                  href={sourceUrl(item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"
                >
                  Watch on {platformName(item)} <ExternalLink className="size-4" />
                </a>
              </div>
            </div>
          )}

          {stalled && !ready && !failed && isActive && (
            <a
              href={sourceUrl(item)}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute left-1/2 top-1/2 z-20 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/70 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md hover:bg-black/85"
            >
              Taking a while… watch on YouTube <ExternalLink className="size-4" />
            </a>
          )}

          {paused && isActive && (
            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
              <div className="grid size-20 place-items-center rounded-full bg-black/40 backdrop-blur-sm">
                <Play className="size-10 translate-x-0.5 fill-white text-white" />
              </div>
            </div>
          )}

          {burst && (
            <Heart
              key={burst.k}
              className="heart-burst pointer-events-none absolute z-20 size-24 fill-[var(--down)] text-[var(--down)]"
              style={{ left: burst.x - 48, top: burst.y - 48 }}
              onAnimationEnd={() => setBurst(null)}
            />
          )}

          {/* Top-right controls inside the frame (YouTube only: Instagram's player has its own) */}
          <div className={`absolute right-3 top-14 z-20 flex-row gap-2 md:top-3 md:flex-col ${isIG ? "hidden" : "flex"}`}>
            <button
              onClick={onToggleMute}
              className="grid size-10 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
            <button
              onClick={togglePause}
              className="hidden size-10 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60 md:grid"
              aria-label={paused ? "Play" : "Pause"}
            >
              {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
            <button
              onClick={onToggleAutoScroll}
              className={`grid size-10 place-items-center rounded-full backdrop-blur-sm transition ${autoScroll ? "bg-[var(--accent)] text-black" : "bg-black/40 text-white hover:bg-black/60"}`}
              aria-label={autoScroll ? "Auto-scroll on" : "Auto-scroll off"}
              title={autoScroll ? "Auto-scroll: on" : "Auto-scroll: off (loops)"}
            >
              {autoScroll ? <ListVideo className="size-5" /> : <Repeat className="size-5" />}
            </button>
          </div>

          {muted && isActive && ready && (
            <button
              onClick={onToggleMute}
              className="absolute left-3 top-14 z-20 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm md:top-3"
            >
              <VolumeX className="size-4" /> Tap for sound
            </button>
          )}

          {/* Caption */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-5 pt-24 pr-16 text-white md:pr-4">
            <Link
              href={`/c/${item.channel.slug}`}
              className="pointer-events-auto inline-flex items-center gap-2 font-semibold hover:underline"
            >
              {item.channel.handle || item.channel.name}
              <span className="text-xs font-normal text-white/60">· {timeAgo(item.published, now)}</span>
            </Link>
            <p className="mt-1 line-clamp-2 text-[15px] leading-snug">{cleanTitle(item.title)}</p>
            {(tickers.length > 0 || hashtags.length > 0) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tickers.map((t) => (
                  <span key={t} className="rounded-md bg-[var(--up)]/20 px-1.5 py-0.5 text-xs font-bold text-[var(--up)]">
                    {t}
                  </span>
                ))}
                {hashtags.map((h) => (
                  <span key={h} className="text-xs font-semibold text-white/80">
                    {h}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-2 flex items-center gap-2 text-xs text-white/70">
              <span className="rounded-full bg-white/15 px-2 py-0.5">{item.channel.topic}</span>
              <span className="flex items-center gap-1">
                <PlatformIcon platform={item.platform} className="size-3.5" />
                {item.views > 0 ? `${compact(item.views)} views on ${platformName(item)}` : platformName(item)}
              </span>
            </div>
          </div>

          {/* Progress bar (click to seek) */}
          {!isIG && <div
            className="group absolute inset-x-0 bottom-0 z-30 h-3 cursor-pointer"
            onClick={(e) => {
              if (!info.duration) return;
              const r = e.currentTarget.getBoundingClientRect();
              player.current?.seek(((e.clientX - r.left) / r.width) * info.duration);
            }}
          >
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20 transition-all group-hover:h-1.5">
              <div className="h-full bg-[var(--accent)]" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>}
        </div>

        <ActionRail item={item} />
      </div>
    </section>
  );
}

function ActionRail({ item }: { item: Item }) {
  const likes = useSet("likes");
  const saves = useSet("saves");
  const follows = useSet("follows");
  const [copied, setCopied] = useState(false);
  const liked = likes.has(item.id);
  const saved = saves.has(item.id);
  const following = follows.has(item.channel.id);

  const share = async () => {
    const url = `${window.location.origin}/s/${item.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
        return;
      }
    } catch {
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="absolute bottom-16 right-1.5 z-20 flex flex-col items-center gap-2.5 text-white md:static md:mb-6 md:gap-4 md:text-[var(--fg)]">
      <div className="relative mb-2">
        <Link href={`/c/${item.channel.slug}`} aria-label={`${item.channel.name} channel`}>
          <Avatar channel={item.channel} size={48} className="ring-2 ring-white md:ring-[var(--border)]" />
        </Link>
        <button
          onClick={() => follows.toggle(item.channel.id)}
          className={`absolute -bottom-2.5 left-1/2 grid size-6 -translate-x-1/2 place-items-center rounded-full transition ${following ? "bg-white text-black" : "bg-[var(--accent)] text-black"}`}
          aria-label={following ? `Unfollow ${item.channel.name}` : `Follow ${item.channel.name}`}
        >
          {following ? <Check className="size-3.5" strokeWidth={3} /> : <Plus className="size-4" strokeWidth={3} />}
        </button>
      </div>

      <RailButton
        label={compact(item.likes + (liked ? 1 : 0))}
        active={liked}
        onClick={() => likes.toggle(item.id)}
        aria={liked ? "Unlike" : "Like"}
      >
        <Heart className={`size-7 transition ${liked ? "scale-110 fill-[var(--down)] text-[var(--down)]" : ""}`} />
      </RailButton>

      <RailButton label="Comments" href={sourceUrl(item)} aria={`Comments on ${platformName(item)}`}>
        <MessageCircle className="size-7" />
      </RailButton>

      <RailButton label={saved ? "Saved" : "Save"} active={saved} onClick={() => saves.toggle(item.id)} aria={saved ? "Remove from saved" : "Save"}>
        <Bookmark className={`size-7 transition ${saved ? "fill-[var(--accent)] text-[var(--accent)]" : ""}`} />
      </RailButton>

      <RailButton label={copied ? "Copied!" : "Share"} onClick={share} aria="Share">
        <Share2 className="size-7" />
      </RailButton>

      <span className="hidden md:contents">
        <RailButton label={platformName(item)} href={sourceUrl(item)} aria={`Open on ${platformName(item)}`}>
          <PlatformIcon platform={item.platform} className="size-6" />
        </RailButton>
      </span>
    </div>
  );
}

function RailButton({
  children,
  label,
  onClick,
  href,
  active,
  aria,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  href?: string;
  active?: boolean;
  aria: string;
}) {
  const inner = (
    <>
      <span
        className="grid size-11 place-items-center rounded-full drop-shadow-[0_1px_3px_rgba(0,0,0,.5)] transition md:size-12 md:bg-[var(--surface-2)] md:drop-shadow-none md:group-hover:bg-[var(--surface-3)]"
      >
        {children}
      </span>
      <span className="text-[11px] font-semibold drop-shadow md:text-xs md:drop-shadow-none">{label}</span>
    </>
  );
  const cls = "group flex flex-col items-center gap-0.5 md:gap-1";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={aria}>
      {inner}
    </a>
  ) : (
    <button onClick={onClick} className={cls} aria-label={aria} aria-pressed={active}>
      {inner}
    </button>
  );
}
