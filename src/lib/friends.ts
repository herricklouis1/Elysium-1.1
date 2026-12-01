import raw from "../../data/friends.json";
import { getAllShorts, getChannels, type Channel, type Item } from "./feed";

export type Friend = {
  slug: string;
  name: string;
  emoji: string;
  bio: string;
  /** Topics from data/channels.json, e.g. "Investing" */
  interests: string[];
  /** Channel slugs (the part after /c/ in a channel URL) */
  follows: string[];
  /** Short IDs this friend recommends. Old IDs that drop out of the feed are ignored. */
  picks: string[];
};

const friends = raw as Friend[];

export function getFriends(): Friend[] {
  return friends;
}

export function getFriend(slug: string): Friend | undefined {
  return friends.find((f) => f.slug === slug);
}

export function getFriendChannels(f: Friend): Channel[] {
  const all = getChannels();
  return f.follows.map((s) => all.find((c) => c.slug === s)).filter((c): c is Channel => !!c);
}

export function getFriendPicks(f: Friend): Item[] {
  const all = getAllShorts();
  return f.picks.map((id) => all.find((s) => s.id === id)).filter((s): s is Item => !!s);
}

/**
 * A friend's For You: their picks first, then everything else scored by
 * followed creators (strongest), shared interests, and freshness, while
 * spacing out creators so the feed doesn't clump. Every Short appears once,
 * so the feed never runs dry. Deterministic for static rendering.
 */
export function getFriendFeed(f: Friend): Item[] {
  const all = getAllShorts();
  const newest = Math.max(...all.map((s) => Date.parse(s.published)));
  const followed = new Set(f.follows);
  const interests = new Set(f.interests);
  const picks = getFriendPicks(f);
  const pickIds = new Set(picks.map((p) => p.id));

  const score = (s: Item) => {
    const ageDays = (newest - Date.parse(s.published)) / 86_400_000;
    return (
      (followed.has(s.channel.slug) ? 6 : 0) +
      (interests.has(s.channel.topic) ? 3 : 0) +
      Math.max(0, 3 - ageDays / 3) + // fresh videos get up to +3
      Math.log10(1 + s.views) * 0.3
    );
  };

  // Greedy pick: best score, minus a penalty if that creator showed up recently,
  // so favourites lead without one channel taking over.
  const pool = all.filter((s) => !pickIds.has(s.id)).map((s) => ({ s, base: score(s) }));
  const out: Item[] = [...picks];
  while (pool.length) {
    const recent = out.slice(-5).map((v) => v.channel.id);
    let best = 0;
    let bestVal = -Infinity;
    pool.forEach(({ s, base }, i) => {
      const k = recent.lastIndexOf(s.channel.id);
      const penalty = k === -1 ? 0 : 3 + (k - recent.length + 5) * 1.5; // most recent hurts most
      const v = base - penalty;
      if (v > bestVal || (v === bestVal && s.id < pool[best].s.id)) {
        best = i;
        bestVal = v;
      }
    });
    out.push(pool.splice(best, 1)[0].s);
  }
  return out;
}

/** What a friend's profile shows in its grid: their picks, or the top of their feed. */
export function getFriendShowcase(f: Friend, n = 12): { title: string; items: Item[] } {
  const picks = getFriendPicks(f);
  if (picks.length) return { title: "Picks", items: picks };
  return { title: "Top of their feed", items: getFriendFeed(f).slice(0, n) };
}
