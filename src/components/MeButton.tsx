"use client";

import { UserCheck, UserRound } from "lucide-react";
import { useHydrated, useMe } from "@/lib/store";

/** "This is me": makes this friend's For You the home feed in this browser. */
export function MeButton({ slug, name }: { slug: string; name: string }) {
  const { me, setMe } = useMe();
  const hydrated = useHydrated();
  const on = hydrated && me === slug;
  return (
    <button
      onClick={() => setMe(on ? null : slug)}
      aria-pressed={on}
      title={on ? "Your home feed is personalized for you" : `Use ${name}'s For You as the home feed on this device`}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${on ? "bg-[var(--up)] text-black" : "bg-[var(--surface-2)] hover:bg-[var(--surface-3)]"}`}
    >
      {on ? <UserCheck className="size-4" /> : <UserRound className="size-4" />}
      {on ? "This is you" : "This is me"}
    </button>
  );
}

export function MeBadge({ slug }: { slug: string }) {
  const { me } = useMe();
  const hydrated = useHydrated();
  if (!hydrated || me !== slug) return null;
  return <span className="rounded-full bg-[var(--up)] px-2 py-0.5 text-[10px] font-bold uppercase text-black">You</span>;
}
