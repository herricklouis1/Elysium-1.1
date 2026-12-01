import { HomeFeed } from "@/components/HomeFeed";
import { generatedAt, getForYou } from "@/lib/feed";
import { getFriendFeed, getFriends } from "@/lib/friends";

export default function ForYouPage() {
  const friends = getFriends();
  const orders = Object.fromEntries(friends.map((f) => [f.slug, getFriendFeed(f).map((s) => s.id)]));
  return <HomeFeed items={getForYou()} orders={orders} friends={friends} now={generatedAt} />;
}
