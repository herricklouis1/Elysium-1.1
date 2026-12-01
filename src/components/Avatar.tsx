"use client";

import { useState } from "react";
import type { Channel } from "@/lib/feed";
import { hueOf } from "@/lib/format";

export function Avatar({ channel, size = 40, className = "" }: { channel: Channel; size?: number; className?: string }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size };
  if (!channel.avatar || broken) {
    const h = hueOf(channel.id);
    return (
      <span
        style={{ ...style, background: `linear-gradient(135deg, hsl(${h} 70% 45%), hsl(${(h + 50) % 360} 70% 30%))`, fontSize: size * 0.4 }}
        className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${className}`}
      >
        {channel.name.slice(0, 1)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={channel.avatar}
      alt=""
      width={size}
      height={size}
      style={style}
      onError={() => setBroken(true)}
      referrerPolicy="no-referrer"
      className={`shrink-0 rounded-full bg-[var(--surface-2)] object-cover ${className}`}
    />
  );
}
