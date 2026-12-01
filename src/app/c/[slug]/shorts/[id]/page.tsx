import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Feed } from "@/components/Feed";
import { generatedAt, getChannel, getChannelShorts, getChannels, getShort } from "@/lib/feed";
import { cleanTitle } from "@/lib/format";

export function generateStaticParams() {
  return getChannels().flatMap((c) => getChannelShorts(c.id).map((s) => ({ slug: c.slug, id: s.id })));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]/shorts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const s = getShort(id);
  return s ? { title: `${cleanTitle(s.title)} — ${s.channel.name}` } : {};
}

/** TikTok-style feed scoped to one creator, opened from their channel page. */
export default async function ChannelShortsFeed({ params }: PageProps<"/c/[slug]/shorts/[id]">) {
  const { slug, id } = await params;
  const channel = getChannel(slug);
  if (!channel) notFound();
  const shorts = getChannelShorts(channel.id);
  if (!shorts.some((s) => s.id === id)) notFound();

  return (
    <Feed
      items={shorts}
      startId={id}
      now={generatedAt}
      header={
        <Link
          href={`/c/${slug}/shorts`}
          className="flex items-center gap-2 rounded-full bg-black/50 py-1.5 pl-2 pr-4 text-sm font-semibold text-white backdrop-blur-md hover:bg-black/70"
        >
          <ArrowLeft className="size-4" />
          <Avatar channel={channel} size={24} />
          {channel.name}
        </Link>
      }
    />
  );
}
