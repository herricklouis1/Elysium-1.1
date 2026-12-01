"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { videoThumb } from "@/lib/format";
import { YouTubePlayer } from "./YouTubePlayer";

/** Click-to-load player: shows a poster until the viewer presses play (fast page loads, no autoplay surprise). */
export function WatchPlayer({ videoId, title }: { videoId: string; title: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black md:rounded-2xl">
      {on ? (
        <YouTubePlayer videoId={videoId} title={title} playing muted={false} controls className="absolute inset-0 size-full" />
      ) : (
        <button onClick={() => setOn(true)} className="group absolute inset-0" aria-label={`Play ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={videoThumb(videoId)} alt="" className="size-full scale-[1.34] object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/20 transition group-hover:bg-black/30">
            <span className="grid size-20 place-items-center rounded-full bg-[var(--accent)] text-black shadow-xl transition group-hover:scale-105">
              <Play className="size-9 translate-x-0.5 fill-black" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
