import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { FriendAvatar } from "@/components/FriendAvatar";
import { MeBadge, MeButton } from "@/components/MeButton";
import { ShortTile } from "@/components/Tiles";
import { getFriend, getFriendChannels, getFriendFeed, getFriendShowcase, getFriends } from "@/lib/friends";
import { hueOf } from "@/lib/format";

export function generateStaticParams() {
  return getFriends().map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/u/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const f = getFriend(slug);
  return f ? { title: `${f.name} (@${f.slug})`, description: f.bio } : {};
}

export default async function ProfilePage({ params }: PageProps<"/u/[slug]">) {
  const { slug } = await params;
  const friend = getFriend(slug);
  if (!friend) notFound();
  const channels = getFriendChannels(friend);
  const showcase = getFriendShowcase(friend);
  const feedSize = getFriendFeed(friend).length;
  const others = getFriends().filter((f) => f.slug !== slug);
  const h = hueOf(friend.slug);

  return (
    <div className="pb-16">
      <div
        className="h-32 md:h-44"
        style={{
          background: `radial-gradient(90% 140% at 20% 0%, hsl(${h} 60% 30%) 0%, transparent 65%), radial-gradient(80% 120% at 100% 100%, hsl(${(h + 60) % 360} 60% 20%) 0%, transparent 60%), #121218`,
        }}
      />
      <div className="mx-auto max-w-[1100px] px-4 md:px-8">
        <div className="-mt-14 flex flex-col items-center text-center md:-mt-16">
          <FriendAvatar friend={friend} size={112} className="ring-4 ring-[var(--bg)]" />
          <h1 className="mt-3 flex items-center gap-2 text-2xl font-bold md:text-3xl">
            {friend.name} <MeBadge slug={friend.slug} />
          </h1>
          <p className="text-[var(--muted)]">@{friend.slug}</p>

          <div className="mt-4 flex gap-8 text-center">
            <Stat n={channels.length} label="Following" />
            <Stat n={friend.picks.length} label="Picks" />
            <Stat n={friend.interests.length} label="Interests" />
          </div>

          {friend.bio && <p className="mt-4 max-w-md text-[15px]">{friend.bio}</p>}
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {friend.interests.map((t) => (
              <span key={t} className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs font-semibold">
                {t}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              href={`/u/${slug}/fyp`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-black hover:brightness-110"
            >
              <Play className="size-4 fill-black" /> Watch {friend.name}&apos;s For You
            </Link>
            <MeButton slug={slug} name={friend.name} />
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">{feedSize} Shorts, ranked for {friend.name}</p>
        </div>

        {channels.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-bold">Follows</h2>
            <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
              {channels.map((c) => (
                <Link key={c.id} href={`/c/${c.slug}`} className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center">
                  <Avatar channel={c} size={64} />
                  <span className="line-clamp-2 text-xs font-medium">{c.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="mb-3 text-lg font-bold">{showcase.title}</h2>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
            {showcase.items.map((s) => (
              <ShortTile key={s.id} item={s} href={`/u/${slug}/fyp/${s.id}`} />
            ))}
          </div>
        </section>

        {others.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-3 text-lg font-bold">More friends</h2>
            <div className="flex flex-wrap gap-3">
              {others.map((f) => (
                <Link key={f.slug} href={`/u/${f.slug}`} className="flex items-center gap-2 rounded-full bg-[var(--surface-1)] py-1.5 pl-1.5 pr-4 hover:bg-[var(--surface-2)]">
                  <FriendAvatar friend={f} size={32} />
                  <span className="text-sm font-semibold">{f.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="text-lg font-bold">{n}</div>
      <div className="text-xs text-[var(--muted)]">{label}</div>
    </div>
  );
}
