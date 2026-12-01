"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Item } from "@/lib/feed";
import type { Friend } from "@/lib/friends";
import { useHydrated, useMe } from "@/lib/store";
import { Feed } from "./Feed";
import { FriendAvatar } from "./FriendAvatar";
import { FeedTabs } from "./Shell";

/**
 * The home For You. If this browser picked a friend profile ("This is me"),
 * it uses that friend's ranking (precomputed at build time as ID lists).
 */
export function HomeFeed({
  items,
  orders,
  friends,
  now,
}: {
  items: Item[];
  orders: Record<string, string[]>;
  friends: Friend[];
  now: string;
}) {
  const { me } = useMe();
  const hydrated = useHydrated();
  const friend = hydrated && me ? friends.find((f) => f.slug === me) : undefined;

  const ordered = useMemo(() => {
    const ids = friend && orders[friend.slug];
    if (!ids) return items;
    const byId = new Map(items.map((v) => [v.id, v]));
    return ids.map((id) => byId.get(id)).filter((v): v is Item => !!v);
  }, [friend, orders, items]);

  return (
    <Feed
      key={friend?.slug ?? "everyone"}
      items={ordered}
      now={now}
      header={
        <div className="flex flex-col items-center gap-1.5">
          <FeedTabs current="foryou" />
          {friend && (
            <Link
              href={`/u/${friend.slug}`}
              className="flex items-center gap-1.5 rounded-full bg-black/50 py-1 pl-1 pr-3 text-xs font-semibold text-white backdrop-blur-md"
            >
              <FriendAvatar friend={friend} size={20} /> Tuned for {friend.name}
            </Link>
          )}
        </div>
      }
    />
  );
}
