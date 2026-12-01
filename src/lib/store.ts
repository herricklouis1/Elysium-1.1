"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed sets (follows, likes, saves) that every component
 * can subscribe to. All reads and writes are guarded: private windows and
 * blocked storage just fall back to in-memory state.
 */
type Key = "follows" | "likes" | "saves" | "me";

const memory: Record<Key, string[]> = { follows: [], likes: [], saves: [], me: [] };
const listeners = new Set<() => void>();
const cache: Partial<Record<Key, string[]>> = {};

function read(key: Key): string[] {
  if (cache[key]) return cache[key]!;
  let value = memory[key];
  try {
    const s = window.localStorage.getItem(`elysium:${key}`);
    if (s) value = JSON.parse(s);
  } catch {}
  cache[key] = value;
  return value;
}

function write(key: Key, value: string[]) {
  cache[key] = value;
  memory[key] = value;
  try {
    window.localStorage.setItem(`elysium:${key}`, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("elysium:")) {
      delete cache[e.key.slice(8) as Key];
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: string[] = [];

export function useSet(key: Key) {
  const list = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const has = useCallback((id: string) => list.includes(id), [list]);
  const toggle = useCallback(
    (id: string) => {
      const cur = read(key);
      write(key, cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur]);
    },
    [key],
  );
  return { list, has, toggle };
}

/** Which friend profile this browser belongs to ("This is me"), or null. */
export function useMe() {
  const list = useSyncExternalStore(subscribe, () => read("me"), () => EMPTY);
  const setMe = useCallback((slug: string | null) => write("me", slug ? [slug] : []), []);
  return { me: list[0] ?? null, setMe };
}

/** True after hydration; use to avoid rendering storage-dependent UI on the server. */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
