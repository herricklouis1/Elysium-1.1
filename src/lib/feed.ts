import raw from "../../data/feed.json";

export type Channel = {
  id: string;
  slug: string;
  name: string;
  handle: string;
  avatar: string;
  about: string;
  topic: string;
  url: string;
  /** Where this creator's content comes from on Elysium. */
  platforms?: Platform[];
  /** Instagram handle, when the creator's Reels are included. */
  instagram?: string;
};

export type Platform = "youtube" | "instagram";

export type Video = {
  id: string;
  title: string;
  description: string;
  published: string;
  views: number;
  likes: number;
  channelId: string;
  platform: Platform;
  /** Instagram Reels only: the post's shortcode (id is "ig-<shortcode>"). */
  shortcode?: string;
};

/** A video with its channel attached, the shape every UI component uses. */
export type Item = Video & { channel: Channel };

type Feed = {
  generatedAt: string;
  channels: Channel[];
  shorts: Video[];
  videos: Video[];
};

const feed = raw as Feed;
const byId = new Map(feed.channels.map((c) => [c.id, c]));

const attach = (v: Video): Item => ({ ...v, channel: byId.get(v.channelId)! });
const newestFirst = (a: Video, b: Video) => b.published.localeCompare(a.published);

export const generatedAt = feed.generatedAt;

export function getChannels(): Channel[] {
  return feed.channels;
}

export function getChannel(slug: string): Channel | undefined {
  return feed.channels.find((c) => c.slug === slug);
}

export function getTopics(): string[] {
  return [...new Set(feed.channels.map((c) => c.topic))];
}

export function getAllShorts(): Item[] {
  return feed.shorts.map(attach);
}

export function getShort(id: string): Item | undefined {
  const v = feed.shorts.find((s) => s.id === id);
  return v && attach(v);
}

export function getVideo(id: string): Item | undefined {
  const v = feed.videos.find((s) => s.id === id);
  return v && attach(v);
}

export function getAllVideos(): Item[] {
  return [...feed.videos].sort(newestFirst).map(attach);
}

export function getChannelShorts(channelId: string): Item[] {
  return feed.shorts.filter((v) => v.channelId === channelId).sort(newestFirst).map(attach);
}

export function getChannelVideos(channelId: string): Item[] {
  return feed.videos.filter((v) => v.channelId === channelId).sort(newestFirst).map(attach);
}

/**
 * The "For You" order: round-robin across creators so no single channel
 * dominates, each creator's queue newest-first, creators ordered by how
 * fresh their latest Short is. Deterministic, so server and client agree.
 */
export function getForYou(): Item[] {
  const queues = new Map<string, Video[]>();
  for (const v of [...feed.shorts].sort(newestFirst)) {
    const q = queues.get(v.channelId) ?? [];
    q.push(v);
    queues.set(v.channelId, q);
  }
  const order = [...queues.values()];
  const out: Item[] = [];
  while (order.some((q) => q.length)) {
    for (const q of order) {
      const v = q.shift();
      if (v) out.push(attach(v));
    }
  }
  return out;
}

/** Up-next list for a long-form watch page: same creator first, then everyone else. */
export function getUpNext(current: Item, limit = 16): Item[] {
  const same = getChannelVideos(current.channelId).filter((v) => v.id !== current.id);
  const rest = getAllVideos().filter((v) => v.channelId !== current.channelId);
  return [...same.slice(0, 6), ...rest].slice(0, limit);
}
