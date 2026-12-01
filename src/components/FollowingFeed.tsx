"use client";

import Link from "next/link";
import type { Channel, Item } from "@/lib/feed";
import { useHydrated, useSet } from "@/lib/store";
import { Avatar } from "./Avatar";
import { Feed } from "./Feed";
import { FollowButton } from "./FollowButton";
import { FeedTabs } from "./Shell";

export function FollowingFeed({ items, channels, now }: { items: Item[]; channels: Channel[]; now: string }) {
  const follows = useSet("follows");
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-[var(--feed-h)] bg-black md:bg-transparent" />;

  const mine = items.filter((v) => follows.has(v.channel.id));
  if (mine.length) return <Feed items={mine} now={now} header={<FeedTabs current="following" />} />;

  const suggested = channels.filter((c) => items.some((v) => v.channel.id === c.id));
  return (
    <div className="min-h-[var(--feed-h)] bg-black md:bg-transparent">
      <div className="flex justify-center pt-3 md:pt-4">
        <FeedTabs current="following" />
      </div>
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <h1 className="font-display text-4xl md:text-5xl">Build your money feed</h1>
        <p className="mx-auto mt-3 max-w-md text-[var(--muted)]">
          Follow creators and newsrooms to see only their Shorts here. You can also tap the + on any avatar in the For
          You feed.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-3 text-left sm:grid-cols-3">
          {suggested.map((c) => (
            <div key={c.id} className="flex flex-col items-center rounded-2xl bg-[var(--surface-1)] p-4 text-center">
              <Link href={`/c/${c.slug}`} className="flex flex-col items-center">
                <Avatar channel={c} size={64} />
                <span className="mt-3 line-clamp-1 font-semibold">{c.name}</span>
                <span className="text-xs text-[var(--muted)]">{c.topic}</span>
              </Link>
              <FollowButton channelId={c.id} className="mt-3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
