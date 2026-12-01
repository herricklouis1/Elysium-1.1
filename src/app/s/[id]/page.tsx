import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/Feed";
import { FeedTabs } from "@/components/Shell";
import { generatedAt, getAllShorts, getForYou, getShort } from "@/lib/feed";
import { cleanTitle, shortThumb } from "@/lib/format";

export function generateStaticParams() {
  return getAllShorts().map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/s/[id]">): Promise<Metadata> {
  const { id } = await params;
  const s = getShort(id);
  if (!s) return {};
  const title = `${cleanTitle(s.title)} — ${s.channel.name}`;
  return {
    title,
    description: s.description.slice(0, 160) || `A short from ${s.channel.name} on Elysium.`,
    openGraph: { title, images: [{ url: shortThumb(s), width: 720, height: 1280 }] },
  };
}

/** Shareable link: the For You feed, starting at this Short. */
export default async function ShortPage({ params }: PageProps<"/s/[id]">) {
  const { id } = await params;
  if (!getShort(id)) notFound();
  return <Feed items={getForYou()} startId={id} now={generatedAt} header={<FeedTabs current="foryou" />} />;
}
