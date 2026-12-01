import type { Metadata } from "next";
import { Explore } from "@/components/Explore";
import { getAllShorts, getAllVideos, getChannels, getTopics } from "@/lib/feed";

export const metadata: Metadata = { title: "Explore" };

export default function ExplorePage() {
  const shorts = getAllShorts();
  // Most-viewed, at most two per creator so one channel can't take over the row.
  const perChannel = new Map<string, number>();
  const trending = [...shorts]
    .sort((a, b) => b.views - a.views)
    .filter((s) => {
      const n = perChannel.get(s.channelId) ?? 0;
      perChannel.set(s.channelId, n + 1);
      return n < 2;
    })
    .slice(0, 12);
  return (
    <Explore
      channels={getChannels()}
      topics={getTopics()}
      trending={trending}
      shorts={shorts}
      videos={getAllVideos()}
    />
  );
}
