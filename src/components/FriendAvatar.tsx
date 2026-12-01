import type { Friend } from "@/lib/friends";
import { hueOf } from "@/lib/format";

export function FriendAvatar({ friend, size = 40, className = "" }: { friend: Friend; size?: number; className?: string }) {
  const h = hueOf(friend.slug);
  return (
    <span
      style={{
        width: size,
        height: size,
        fontSize: size * 0.5,
        background: `linear-gradient(135deg, hsl(${h} 65% 55%), hsl(${(h + 60) % 360} 70% 35%))`,
      }}
      className={`grid shrink-0 place-items-center rounded-full ${className}`}
      aria-hidden
    >
      {friend.emoji || friend.name.slice(0, 1)}
    </span>
  );
}
