import Link from "next/link";
import { Play } from "lucide-react";
import type { Item } from "@/lib/feed";
import { cleanTitle, compact, shortThumb, timeAgo, videoThumb } from "@/lib/format";
import { Avatar } from "./Avatar";
import { PlatformIcon } from "./PlatformIcon";

export function ShortTile({ item, href, showChannel = false }: { item: Item; href: string; showChannel?: boolean }) {
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-[var(--surface-2)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={shortThumb(item)}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <PlatformIcon platform={item.platform} className="absolute right-2 top-2 size-5 drop-shadow" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/80 to-transparent px-2.5 pb-2 pt-10 text-sm font-semibold text-white">
          <Play className="size-3.5 fill-white" />
          {item.views ? compact(item.views) : "New"}
        </div>
      </div>
      <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug">{cleanTitle(item.title)}</p>
      {showChannel && <p className="mt-0.5 truncate text-xs text-[var(--muted)]">{item.channel.name}</p>}
    </Link>
  );
}

export function VideoTile({ item, now, showChannel = true }: { item: Item; now: string; showChannel?: boolean }) {
  return (
    <div className="group">
      <Link href={`/v/${item.id}`} className="block">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-[var(--surface-2)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={videoThumb(item.id)}
            alt=""
            loading="lazy"
            className="size-full scale-[1.34] object-cover transition duration-300 group-hover:scale-[1.38]"
          />
        </div>
      </Link>
      <div className="mt-3 flex gap-3">
        {showChannel && (
          <Link href={`/c/${item.channel.slug}`} className="shrink-0">
            <Avatar channel={item.channel} size={36} />
          </Link>
        )}
        <div className="min-w-0">
          <Link href={`/v/${item.id}`}>
            <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug">{item.title}</h3>
          </Link>
          {showChannel && (
            <Link href={`/c/${item.channel.slug}`} className="mt-1 block truncate text-sm text-[var(--muted)] hover:text-[var(--fg)]">
              {item.channel.name}
            </Link>
          )}
          <p className="text-sm text-[var(--muted)]">
            {item.views ? `${compact(item.views)} views · ` : ""}
            {timeAgo(item.published, now)}
          </p>
        </div>
      </div>
    </div>
  );
}
