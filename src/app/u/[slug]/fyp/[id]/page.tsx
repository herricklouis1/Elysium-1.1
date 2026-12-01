import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/Feed";
import { FriendFeedHeader } from "@/components/FriendFeedHeader";
import { generatedAt } from "@/lib/feed";
import { getFriend, getFriendFeed, getFriendShowcase, getFriends } from "@/lib/friends";

export function generateStaticParams() {
  // Only the Shorts shown on the profile grid link here.
  return getFriends().flatMap((f) => getFriendShowcase(f).items.map((s) => ({ slug: f.slug, id: s.id })));
}

export async function generateMetadata({ params }: PageProps<"/u/[slug]/fyp/[id]">): Promise<Metadata> {
  const { slug } = await params;
  const f = getFriend(slug);
  return f ? { title: `${f.name}'s For You` } : {};
}

export default async function FriendFypAt({ params }: PageProps<"/u/[slug]/fyp/[id]">) {
  const { slug, id } = await params;
  const friend = getFriend(slug);
  if (!friend) notFound();
  const items = getFriendFeed(friend);
  if (!items.some((s) => s.id === id)) notFound();
  return <Feed items={items} startId={id} now={generatedAt} header={<FriendFeedHeader friend={friend} />} />;
}
