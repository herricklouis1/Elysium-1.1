import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Friend } from "@/lib/friends";
import { FriendAvatar } from "./FriendAvatar";

export function FriendFeedHeader({ friend }: { friend: Friend }) {
  return (
    <Link
      href={`/u/${friend.slug}`}
      className="flex items-center gap-2 rounded-full bg-black/50 py-1.5 pl-2 pr-4 text-sm font-semibold text-white backdrop-blur-md hover:bg-black/70"
    >
      <ArrowLeft className="size-4" />
      <FriendAvatar friend={friend} size={24} />
      {friend.name}&apos;s For You
    </Link>
  );
}
