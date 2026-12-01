"use client";

import { Check } from "lucide-react";
import { useHydrated, useSet } from "@/lib/store";

export function FollowButton({ channelId, className = "" }: { channelId: string; className?: string }) {
  const follows = useSet("follows");
  const hydrated = useHydrated();
  const on = hydrated && follows.has(channelId);
  return (
    <button
      onClick={() => follows.toggle(channelId)}
      aria-pressed={on}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${on ? "bg-[var(--surface-2)] text-[var(--fg)] hover:bg-[var(--surface-3)]" : "bg-[var(--accent)] text-black hover:brightness-110"} ${className}`}
    >
      {on && <Check className="size-4" strokeWidth={3} />}
      {on ? "Following" : "Follow"}
    </button>
  );
}
