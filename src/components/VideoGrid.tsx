"use client";

import { useState } from "react";
import type { Item } from "@/lib/feed";
import { VideoTile } from "./Tiles";

export function VideoGrid({ items, topics, now }: { items: Item[]; topics: string[]; now: string }) {
  const [topic, setTopic] = useState("All");
  const shown = topic === "All" ? items : items.filter((v) => v.channel.topic === topic);
  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-16 md:px-8">
      <div className="no-scrollbar sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto bg-[var(--bg)]/90 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
        {["All", ...topics].map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={`h-8 shrink-0 rounded-lg px-3 text-sm font-semibold transition ${topic === t ? "bg-[var(--fg)] text-[var(--bg)]" : "bg-[var(--surface-2)] hover:bg-[var(--surface-3)]"}`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid gap-x-4 gap-y-10 pt-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {shown.map((v) => (
          <VideoTile key={v.id} item={v} now={now} />
        ))}
      </div>
    </div>
  );
}
