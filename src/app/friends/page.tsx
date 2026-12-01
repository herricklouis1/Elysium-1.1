import type { Metadata } from "next";
import Link from "next/link";
import { Play } from "lucide-react";
import { FriendAvatar } from "@/components/FriendAvatar";
import { MeBadge } from "@/components/MeButton";
import { getFriendChannels, getFriends } from "@/lib/friends";

export const metadata: Metadata = { title: "Friends" };

export default function FriendsPage() {
  const friends = getFriends();
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 md:px-8">
      <h1 className="font-display text-4xl md:text-6xl">
        The <span className="text-[var(--accent)]">crew</span>
      </h1>
      <p className="mt-2 max-w-xl text-[var(--muted)]">
        Everyone gets their own For You, built from the creators they follow and the topics they care about. Find
        yourself and tap <span className="font-semibold text-[var(--fg)]">This is me</span> to make it your home feed.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {friends.map((f) => {
          const chans = getFriendChannels(f);
          return (
            <div key={f.slug} className="flex flex-col rounded-2xl bg-[var(--surface-1)] p-5">
              <Link href={`/u/${f.slug}`} className="flex items-center gap-4">
                <FriendAvatar friend={f} size={64} />
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-lg font-bold">
                    {f.name} <MeBadge slug={f.slug} />
                  </span>
                  <span className="block text-sm text-[var(--muted)]">@{f.slug}</span>
                </span>
              </Link>
              <p className="mt-3 line-clamp-2 text-sm text-[var(--muted)]">{f.bio}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {f.interests.map((t) => (
                  <span key={t} className="rounded-full bg-[var(--surface-3)] px-2.5 py-0.5 text-xs font-semibold">
                    {t}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-[var(--muted)]">
                Follows {chans.slice(0, 3).map((c) => c.name).join(", ")}
                {chans.length > 3 ? ` +${chans.length - 3}` : ""}
              </p>
              <div className="mt-auto flex gap-2 pt-4">
                <Link
                  href={`/u/${f.slug}/fyp`}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] text-sm font-semibold text-black hover:brightness-110"
                >
                  <Play className="size-4 fill-black" /> Their For You
                </Link>
                <Link
                  href={`/u/${f.slug}`}
                  className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-[var(--surface-2)] text-sm font-semibold hover:bg-[var(--surface-3)]"
                >
                  Profile
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
