import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChannelHeader } from "@/components/ChannelHeader";
import { ShortTile } from "@/components/Tiles";
import { getChannel, getChannelShorts, getChannelVideos, getChannels } from "@/lib/feed";

export function generateStaticParams() {
  return getChannels().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]/shorts">): Promise<Metadata> {
  const { slug } = await params;
  const c = getChannel(slug);
  return c ? { title: `${c.name} Shorts` } : {};
}

export default async function ChannelShorts({ params }: PageProps<"/c/[slug]/shorts">) {
  const { slug } = await params;
  const channel = getChannel(slug);
  if (!channel) notFound();
  const shorts = getChannelShorts(channel.id);
  const videos = getChannelVideos(channel.id);
  return (
    <div className="pb-16">
      <ChannelHeader channel={channel} shorts={shorts.length} videos={videos.length} tab="shorts" />
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-3 gap-y-6 px-4 py-6 sm:grid-cols-3 md:grid-cols-4 md:px-8 lg:grid-cols-5 xl:grid-cols-6">
        {shorts.map((s) => (
          <ShortTile key={s.id} item={s} href={`/c/${slug}/shorts/${s.id}`} />
        ))}
        {shorts.length === 0 && <p className="col-span-full py-16 text-center text-[var(--muted)]">No Shorts yet.</p>}
      </div>
    </div>
  );
}
