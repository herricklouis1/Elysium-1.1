import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChannelHeader } from "@/components/ChannelHeader";
import { VideoTile } from "@/components/Tiles";
import { generatedAt, getChannel, getChannelShorts, getChannelVideos, getChannels } from "@/lib/feed";

export function generateStaticParams() {
  return getChannels().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]/videos">): Promise<Metadata> {
  const { slug } = await params;
  const c = getChannel(slug);
  return c ? { title: `${c.name} Videos` } : {};
}

export default async function ChannelVideos({ params }: PageProps<"/c/[slug]/videos">) {
  const { slug } = await params;
  const channel = getChannel(slug);
  if (!channel) notFound();
  const shorts = getChannelShorts(channel.id);
  const videos = getChannelVideos(channel.id);
  return (
    <div className="pb-16">
      <ChannelHeader channel={channel} shorts={shorts.length} videos={videos.length} tab="videos" />
      <div className="mx-auto grid max-w-[1280px] gap-x-4 gap-y-8 px-4 py-6 sm:grid-cols-2 md:px-8 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((v) => (
          <VideoTile key={v.id} item={v} now={generatedAt} showChannel={false} />
        ))}
        {videos.length === 0 && <p className="col-span-full py-16 text-center text-[var(--muted)]">No videos yet.</p>}
      </div>
    </div>
  );
}
