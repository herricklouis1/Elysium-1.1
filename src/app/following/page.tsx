import type { Metadata } from "next";
import { FollowingFeed } from "@/components/FollowingFeed";
import { generatedAt, getChannels, getForYou } from "@/lib/feed";

export const metadata: Metadata = { title: "Following" };

export default function FollowingPage() {
  return <FollowingFeed items={getForYou()} channels={getChannels()} now={generatedAt} />;
}
