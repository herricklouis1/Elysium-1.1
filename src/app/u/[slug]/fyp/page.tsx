import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Feed } from "@/components/Feed";
import { FriendFeedHeader } from "@/components/FriendFeedHeader";
import { generatedAt } from "@/lib/feed";
import { getFriend, getFriendFeed, getFriends } from "@/lib/friends";

export function generateStaticParams() {
  return getFriends().map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/u/[slug]/fyp">): Promise<Metadata> {
  const { slug } = await params;
  const f = getFriend(slug);
  return f ? { title: `${f.name}'s For You` } : {};
}

export default async function FriendFyp({ params }: PageProps<"/u/[slug]/fyp">) {
  const { slug } = await params;
  const friend = getFriend(slug);
  if (!friend) notFound();
  return <Feed items={getFriendFeed(friend)} now={generatedAt} header={<FriendFeedHeader friend={friend} />} />;
}
