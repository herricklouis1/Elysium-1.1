"use client";

import Link from "next/link";
import { Search, TrendingUp, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Channel, Item } from "@/lib/feed";
import { cleanTitle, compact } from "@/lib/format";
import { Avatar } from "./Avatar";
import { FollowButton } from "./FollowButton";
import { ShortTile } from "./Tiles";

type Props = { channels: Channel[]; topics: string[]; trending: Item[]; shorts: Item[]; videos: Item[] };

export function Explore({ channels, topics, trending, shorts, videos }: Props) {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const query = q.trim().toLowerCase();

  const results = useMemo(() => {
    if (!query) return null;
    const match = (s: string) => s.toLowerCase().includes(query);
    return {
      channels: channels.filter((c) => match(c.name) || match(c.handle) || match(c.topic)),
      shorts: shorts.filter((v) => match(v.title) || match(v.channel.name)).slice(0, 18),
      videos: videos.filter((v) => match(v.title) || match(v.channel.name)).slice(0, 10),
    };
  }, [query, channels, shorts, videos]);

  const shownChannels = topic ? channels.filter((c) => c.topic === topic) : channels;
  const counts = (id: string) => shorts.filter((s) => s.channel.id === id).length + videos.filter((v) => v.channel.id === id).length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 md:px-8">
      <h1 className="font-display text-4xl md:text-6xl">
        Explore <span className="text-[var(--accent)]">money</span>
      </h1>

      <label className="mt-6 flex h-12 items-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface-1)] px-5 focus-within:border-[var(--accent)]">
        <Search className="size-5 text-[var(--muted)]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search creators, stocks, topics…  try “tesla”, “debt”, “ETF”"
          className="h-full flex-1 bg-transparent text-[15px] outline-none placeholder:text-[var(--muted)]"
        />
        {q && (
          <button onClick={() => setQ("")} aria-label="Clear search">
            <X className="size-5 text-[var(--muted)]" />
          </button>
        )}
      </label>

      {results ? (
        <div className="mt-8 space-y-10">
          {results.channels.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-bold">Creators</h2>
              <div className="flex flex-wrap gap-3">
                {results.channels.map((c) => (
                  <Link key={c.id} href={`/c/${c.slug}`} className="flex items-center gap-3 rounded-full bg-[var(--surface-1)] py-2 pl-2 pr-5 hover:bg-[var(--surface-2)]">
                    <Avatar channel={c} size={36} />
                    <span className="font-semibold">{c.name}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {results.shorts.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-bold">Shorts</h2>
              <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {results.shorts.map((s) => (
                  <ShortTile key={s.id} item={s} href={`/s/${s.id}`} showChannel />
                ))}
              </div>
            </section>
          )}
          {results.videos.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-bold">Videos</h2>
              <ul className="divide-y divide-[var(--border)]">
                {results.videos.map((v) => (
                  <li key={v.id}>
                    <Link href={`/v/${v.id}`} className="flex items-center justify-between gap-4 py-3 hover:text-[var(--accent)]">
                      <span className="line-clamp-1 font-medium">{v.title}</span>
                      <span className="shrink-0 text-sm text-[var(--muted)]">{v.channel.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!results.channels.length && !results.shorts.length && !results.videos.length && (
            <p className="py-16 text-center text-[var(--muted)]">No matches for “{q}”.</p>
          )}
        </div>
      ) : (
        <>
          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <TrendingUp className="size-5 text-[var(--up)]" /> Trending Shorts
            </h2>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0 lg:grid-cols-6">
              {trending.map((s, i) => (
                <div key={s.id} className="relative w-40 shrink-0 md:w-auto">
                  <span className="absolute left-2 top-2 z-10 font-display text-4xl leading-none text-white drop-shadow-[0_2px_6px_rgba(0,0,0,.8)]">
                    {i + 1}
                  </span>
                  <ShortTile item={s} href={`/s/${s.id}`} showChannel />
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 className="mr-2 text-lg font-bold">Creators</h2>
              {[null, ...topics].map((t) => (
                <button
                  key={t ?? "all"}
                  onClick={() => setTopic(t)}
                  className={`h-8 rounded-lg px-3 text-sm font-semibold transition ${topic === t ? "bg-[var(--fg)] text-[var(--bg)]" : "bg-[var(--surface-2)] hover:bg-[var(--surface-3)]"}`}
                >
                  {t ?? "All"}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shownChannels.map((c) => (
                <div key={c.id} className="flex items-center gap-4 rounded-2xl bg-[var(--surface-1)] p-4 transition hover:bg-[var(--surface-2)]">
                  <Link href={`/c/${c.slug}`} className="flex min-w-0 flex-1 items-center gap-4">
                    <Avatar channel={c} size={56} />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{c.name}</span>
                      <span className="block truncate text-sm text-[var(--muted)]">
                        {c.topic} · {compact(counts(c.id))} uploads
                      </span>
                    </span>
                  </Link>
                  <FollowButton channelId={c.id} />
                </div>
              ))}
            </div>
          </section>

          <Link
            href="/videos"
            className="mt-12 flex items-center justify-between rounded-2xl bg-[var(--surface-1)] p-5 transition hover:bg-[var(--surface-2)]"
          >
            <span>
              <span className="block font-bold">Long-form videos</span>
              <span className="text-sm text-[var(--muted)]">Full episodes and deep dives from every creator</span>
            </span>
            <span className="text-2xl text-[var(--accent)]">→</span>
          </Link>

          <section className="mt-12">
            <h2 className="mb-4 text-lg font-bold">Latest across Elysium</h2>
            <ul className="divide-y divide-[var(--border)] rounded-2xl bg-[var(--surface-1)] px-4">
              {shorts
                .slice()
                .sort((a, b) => b.published.localeCompare(a.published))
                .slice(0, 8)
                .map((s) => (
                  <li key={s.id}>
                    <Link href={`/s/${s.id}`} className="flex items-center gap-3 py-3 hover:text-[var(--accent)]">
                      <Avatar channel={s.channel} size={28} />
                      <span className="line-clamp-1 flex-1 text-sm font-medium">{cleanTitle(s.title)}</span>
                      <span className="shrink-0 text-xs text-[var(--muted)]">{s.channel.name}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
