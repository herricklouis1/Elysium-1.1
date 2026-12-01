import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { WatchPlayer } from "@/components/WatchPlayer";
import { generatedAt, getAllVideos, getChannelShorts, getChannelVideos, getUpNext, getVideo } from "@/lib/feed";
import { compact, shortDate, timeAgo, videoThumb } from "@/lib/format";

export function generateStaticParams() {
  return getAllVideos().map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: PageProps<"/v/[id]">): Promise<Metadata> {
  const { id } = await params;
  const v = getVideo(id);
  if (!v) return {};
  return {
    title: v.title,
    description: v.description.slice(0, 160),
    openGraph: { images: [videoThumb(v.id)] },
  };
}

export default async function WatchPage({ params }: PageProps<"/v/[id]">) {
  const { id } = await params;
  const video = getVideo(id);
  if (!video) notFound();
  const upNext = getUpNext(video);
  const c = video.channel;

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-0 pb-16 md:px-6 md:pt-6 xl:flex-row">
      <div className="min-w-0 flex-1">
        <WatchPlayer videoId={video.id} title={video.title} />
        <div className="px-4 md:px-0">
          <h1 className="mt-4 text-xl font-bold leading-snug">{video.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link href={`/c/${c.slug}`} className="flex items-center gap-3">
              <Avatar channel={c} size={40} />
              <span>
                <span className="block font-semibold">{c.name}</span>
                <span className="block text-xs text-[var(--muted)]">
                  {getChannelShorts(c.id).length + getChannelVideos(c.id).length} uploads on Elysium
                </span>
              </span>
            </Link>
            <FollowButton channelId={c.id} className="ml-2" />
            <a
              href={`https://www.youtube.com/watch?v=${video.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-4 text-sm font-semibold hover:bg-[var(--surface-3)]"
            >
              Comments on YouTube <ExternalLink className="size-3.5" />
            </a>
          </div>
          <details className="group mt-4 rounded-xl bg-[var(--surface-1)] p-3 text-sm">
            <summary className="cursor-pointer list-none">
              <span className="font-semibold">
                {video.views ? `${compact(video.views)} views  ` : ""}
                {shortDate(video.published)}
              </span>
              <span className="mt-1 line-clamp-2 whitespace-pre-line text-[var(--muted)] group-open:hidden">
                {video.description}
              </span>
              <span className="mt-1 block font-semibold group-open:hidden">…more</span>
            </summary>
            <p className="mt-1 whitespace-pre-line text-[var(--muted)]">{video.description}</p>
          </details>
        </div>
      </div>

      <aside className="px-4 md:px-0 xl:w-[400px] xl:shrink-0">
        <h2 className="mb-3 text-sm font-semibold text-[var(--muted)]">Up next</h2>
        <div className="flex flex-col gap-3">
          {upNext.map((v) => (
            <Link key={v.id} href={`/v/${v.id}`} className="group flex gap-3">
              <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-2)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={videoThumb(v.id)} alt="" loading="lazy" className="size-full scale-[1.34] object-cover" />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-[var(--accent)]">{v.title}</p>
                <p className="mt-1 truncate text-xs text-[var(--muted)]">{v.channel.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  {v.views ? `${compact(v.views)} views · ` : ""}
                  {timeAgo(v.published, generatedAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
