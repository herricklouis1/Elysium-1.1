import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ChannelHeader } from "@/components/ChannelHeader";
import { ShortTile, VideoTile } from "@/components/Tiles";
import { generatedAt, getChannel, getChannelShorts, getChannelVideos, getChannels } from "@/lib/feed";
import { compact, timeAgo, videoThumb } from "@/lib/format";

export function generateStaticParams() {
  return getChannels().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getChannel(slug);
  if (!c) return {};
  return {
    title: `${c.name} (${c.handle})`,
    description: c.about.slice(0, 160),
    openGraph: { images: c.avatar ? [c.avatar] : [] },
  };
}

export default async function ChannelHome({ params }: PageProps<"/c/[slug]">) {
  const { slug } = await params;
  const channel = getChannel(slug);
  if (!channel) notFound();
  const shorts = getChannelShorts(channel.id);
  const videos = getChannelVideos(channel.id);
  const featured = videos[0];

  return (
    <div className="pb-16">
      <ChannelHeader channel={channel} shorts={shorts.length} videos={videos.length} tab="home" />
      <div className="mx-auto max-w-[1280px] px-4 md:px-8">
        {featured && (
          <section className="flex flex-col gap-5 border-b border-[var(--border)] py-6 md:flex-row">
            <Link href={`/v/${featured.id}`} className="group relative block aspect-video shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)] md:w-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={videoThumb(featured.id)} alt="" className="size-full scale-[1.34] object-cover transition group-hover:scale-[1.38]" />
            </Link>
            <div className="min-w-0">
              <Link href={`/v/${featured.id}`}>
                <h2 className="text-lg font-semibold leading-snug hover:underline">{featured.title}</h2>
              </Link>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {featured.views ? `${compact(featured.views)} views · ` : ""}
                {timeAgo(featured.published, generatedAt)}
              </p>
              <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm text-[var(--muted)]">{featured.description}</p>
            </div>
          </section>
        )}

        {shorts.length > 0 && (
          <section className="border-b border-[var(--border)] py-6">
            <ShelfTitle href={`/c/${slug}/shorts`}>Shorts</ShelfTitle>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0 lg:grid-cols-6">
              {shorts.slice(0, 6).map((s) => (
                <div key={s.id} className="w-40 shrink-0 md:w-auto">
                  <ShortTile item={s} href={`/c/${slug}/shorts/${s.id}`} />
                </div>
              ))}
            </div>
          </section>
        )}

        {videos.length > 1 && (
          <section className="py-6">
            <ShelfTitle href={`/c/${slug}/videos`}>Videos</ShelfTitle>
            <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {videos.slice(1, 9).map((v) => (
                <VideoTile key={v.id} item={v} now={generatedAt} showChannel={false} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function ShelfTitle({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-4 inline-flex items-center gap-1 text-xl font-bold hover:text-[var(--accent)]">
      {children} <ChevronRight className="size-5" />
    </Link>
  );
}
