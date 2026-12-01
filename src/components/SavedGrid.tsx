"use client";

import Link from "next/link";
import { Bookmark, Heart } from "lucide-react";
import { useState } from "react";
import type { Item } from "@/lib/feed";
import { useHydrated, useSet } from "@/lib/store";
import { ShortTile } from "./Tiles";

export function SavedGrid({ items }: { items: Item[] }) {
  const [tab, setTab] = useState<"saves" | "likes">("saves");
  const saves = useSet("saves");
  const likes = useSet("likes");
  const hydrated = useHydrated();
  const ids = tab === "saves" ? saves.list : likes.list;
  const list = hydrated ? ids.map((id) => items.find((v) => v.id === id)).filter((v): v is Item => !!v) : [];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 md:px-8">
      <h1 className="font-display text-4xl md:text-5xl">Your library</h1>
      <div className="mt-6 flex gap-2">
        {(
          [
            ["saves", "Saved", Bookmark],
            ["likes", "Liked", Heart],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${tab === key ? "bg-[var(--fg)] text-[var(--bg)]" : "bg-[var(--surface-2)] hover:bg-[var(--surface-3)]"}`}
          >
            <Icon className="size-4" /> {label}
            {hydrated && <span className="opacity-60">{(key === "saves" ? saves : likes).list.length}</span>}
          </button>
        ))}
      </div>
      {hydrated && list.length === 0 ? (
        <div className="py-24 text-center text-[var(--muted)]">
          <p>Nothing here yet.</p>
          <Link href="/" className="mt-2 inline-block font-semibold text-[var(--accent)] hover:underline">
            Start swiping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {list.map((v) => (
            <ShortTile key={v.id} item={v} href={`/s/${v.id}`} showChannel />
          ))}
        </div>
      )}
    </div>
  );
}
