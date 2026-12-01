"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Compass, Contact, Home, LayoutDashboard, PlaySquare, Users } from "lucide-react";
import type { Channel } from "@/lib/feed";
import type { Friend } from "@/lib/friends";
import { useHydrated, useMe, useSet } from "@/lib/store";
import { FriendAvatar } from "./FriendAvatar";
import { Avatar } from "./Avatar";
import { LogoMark, Wordmark } from "./Logo";

const NAV = [
  { href: "/", label: "For You", icon: Home, mobile: true },
  { href: "/following", label: "Following", icon: Users, mobile: true },
  { href: "/friends", label: "Friends", icon: Contact, mobile: true },
  { href: "/explore", label: "Explore", icon: Compass, mobile: true },
  { href: "/videos", label: "Videos", icon: PlaySquare, mobile: false },
  { href: "/saved", label: "Saved", icon: Bookmark, mobile: true },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, mobile: false },
];

function isActive(path: string, href: string) {
  if (href === "/") return path === "/" || path.startsWith("/s/");
  if (href === "/friends") return path === "/friends" || path.startsWith("/u/");
  return path === href || path.startsWith(href + "/");
}

export function Sidebar({ channels, friends }: { channels: Channel[]; friends: Friend[] }) {
  const path = usePathname();
  const { me } = useMe();
  const follows = useSet("follows");
  const hydrated = useHydrated();
  const followed = channels.filter((c) => follows.has(c.id));
  const list = hydrated && followed.length ? followed : channels.slice(0, 8);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--side-w)] flex-col border-r border-[var(--border)] bg-[var(--bg)] md:flex">
      <Link href="/" className="flex h-16 items-center px-5 lg:px-6" aria-label="Elysium home">
        <span className="hidden lg:block">
          <Wordmark />
        </span>
        <span className="lg:hidden">
          <LogoMark />
        </span>
      </Link>

      <nav className="flex flex-col gap-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = isActive(path, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-4 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition ${on ? "bg-[var(--surface-2)] text-[var(--accent)]" : "text-[var(--fg)] hover:bg-[var(--surface-1)]"}`}
            >
              <Icon className="size-6 shrink-0" strokeWidth={on ? 2.5 : 2} />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mx-6 my-4 hidden border-t border-[var(--border)] lg:block" />

      <div className="no-scrollbar hidden flex-1 overflow-y-auto px-3 lg:block">
        {friends.length > 0 && (
          <>
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Friends</p>
            {friends.map((f) => (
              <Link
                key={f.slug}
                href={`/u/${f.slug}`}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-[var(--surface-1)] ${path.startsWith(`/u/${f.slug}`) ? "bg-[var(--surface-1)]" : ""}`}
              >
                <FriendAvatar friend={f} size={32} />
                <span className="truncate text-sm font-semibold">{f.name}</span>
                {hydrated && me === f.slug && (
                  <span className="ml-auto rounded-full bg-[var(--up)] px-1.5 text-[10px] font-bold uppercase text-black">You</span>
                )}
              </Link>
            ))}
            <div className="mx-3 my-3 border-t border-[var(--border)]" />
          </>
        )}
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          {hydrated && followed.length ? "Following" : "Creators"}
        </p>
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/c/${c.slug}`}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-[var(--surface-1)] ${path.startsWith(`/c/${c.slug}`) ? "bg-[var(--surface-1)]" : ""}`}
          >
            <Avatar channel={c} size={32} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{c.name}</span>
              <span className="block truncate text-xs text-[var(--muted)]">{c.handle}</span>
            </span>
          </Link>
        ))}
        <Link href="/explore" className="block px-3 py-2 text-sm font-semibold text-[var(--accent)] hover:underline">
          See all creators
        </Link>
      </div>

      <p className="hidden px-6 py-4 text-[11px] leading-relaxed text-[var(--muted)] lg:block">
        Videos play through YouTube&apos;s and Instagram&apos;s embedded players. All content belongs to its creators. Nothing here is
        financial advice.
      </p>
    </aside>
  );
}

export function BottomNav() {
  const path = usePathname();
  const feed =
    path === "/" || path.startsWith("/s/") || path.includes("/shorts/") || path.includes("/fyp") || path === "/following";
  return (
    <nav
      className={`fixed inset-x-0 bottom-0 z-40 flex h-[var(--nav-h)] items-stretch justify-around border-t md:hidden ${feed ? "border-white/10 bg-black text-white" : "border-[var(--border)] bg-[var(--bg)]"}`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {NAV.filter((n) => n.mobile).map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${on ? "" : "opacity-60"}`}
          >
            <Icon className="size-6" strokeWidth={on ? 2.5 : 2} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function FeedTabs({ current }: { current: "following" | "foryou" }) {
  const tab = (href: string, label: string, on: boolean) => (
    <Link
      href={href}
      className={`relative px-1 pb-1.5 text-[17px] font-bold transition ${on ? "text-white" : "text-white/60 hover:text-white/90"}`}
    >
      {label}
      {on && <span className="absolute inset-x-1/4 -bottom-0.5 h-[3px] rounded-full bg-white" />}
    </Link>
  );
  return (
    <div className="flex items-center gap-6 rounded-full px-5 py-1.5 drop-shadow-[0_1px_4px_rgba(0,0,0,.6)] md:bg-black/50 md:backdrop-blur-md">
      {tab("/following", "Following", current === "following")}
      {tab("/", "For You", current === "foryou")}
    </div>
  );
}
