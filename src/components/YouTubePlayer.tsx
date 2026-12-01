"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useHydrated } from "@/lib/store";

export type PlayerHandle = {
  play(): void;
  pause(): void;
  seek(seconds: number): void;
};

export type PlayerInfo = {
  playerState?: number; // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
  currentTime?: number;
  duration?: number;
};

type Props = {
  videoId: string;
  title: string;
  /** Whether this player should be playing. Applied as soon as the player is ready. */
  playing?: boolean;
  muted?: boolean;
  controls?: boolean;
  className?: string;
  onInfo?: (info: PlayerInfo) => void;
  onEnded?: () => void;
  onError?: (code: number) => void;
};

let nextId = 1;

/**
 * Official YouTube embed (privacy-enhanced domain) driven through the
 * IFrame Player API's postMessage protocol, without loading the API script.
 *
 * - The iframe URL is frozen at mount, so toggling sound or play state never reloads the video.
 * - The "listening" handshake is retried until the player answers (it often isn't ready at iframe load).
 * - play/pause/mute are re-applied once the player reports ready, so nothing sent early is lost.
 */
export const YouTubePlayer = forwardRef<PlayerHandle, Props>(function YouTubePlayer(
  { videoId, title, playing = true, muted = true, controls = false, className, onInfo, onEnded, onError },
  ref,
) {
  const hydrated = useHydrated();
  const frame = useRef<HTMLIFrameElement>(null);
  const id = useRef(nextId++);
  const ready = useRef(false);
  const want = useRef({ playing, muted });
  want.current = { playing, muted };
  const cb = useRef({ onInfo, onEnded, onError });
  cb.current = { onInfo, onEnded, onError };

  const post = (msg: object) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ ...msg, id: id.current, channel: "widget" }), "*");
  const send = (func: string, args: unknown[] = []) => post({ event: "command", func, args });

  const applyMute = (m: boolean) => {
    if (m) send("mute");
    else {
      send("unMute");
      send("setVolume", [100]);
    }
  };

  useImperativeHandle(ref, () => ({
    play: () => send("playVideo"),
    pause: () => send("pauseVideo"),
    seek: (s: number) => send("seekTo", [s, true]),
  }));

  // URL is computed once per mount.
  const [src] = useState(() => {
    const p = new URLSearchParams({
      enablejsapi: "1",
      autoplay: playing ? "1" : "0",
      mute: muted ? "1" : "0",
      controls: controls ? "1" : "0",
      playsinline: "1",
      rel: "0",
      iv_load_policy: "3",
      disablekb: controls ? "0" : "1",
      fs: controls ? "1" : "0",
      widget_referrer: typeof window !== "undefined" ? window.location.href : "",
    });
    if (typeof window !== "undefined") p.set("origin", window.location.origin);
    return `https://www.youtube-nocookie.com/embed/${videoId}?${p}`;
  });

  useEffect(() => {
    let tries = 0;
    const handshake = window.setInterval(() => {
      if (ready.current || tries++ > 60) return window.clearInterval(handshake);
      post({ event: "listening" });
    }, 250);

    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: PlayerInfo | number | null };
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (!ready.current && (data.event === "onReady" || data.event === "initialDelivery" || data.event === "infoDelivery")) {
        ready.current = true;
        window.clearInterval(handshake);
        applyMute(want.current.muted);
        send(want.current.playing ? "playVideo" : "pauseVideo");
      }
      if ((data.event === "infoDelivery" || data.event === "initialDelivery") && data.info && typeof data.info === "object") {
        cb.current.onInfo?.(data.info);
        if (data.info.playerState === 0) cb.current.onEnded?.();
      } else if (data.event === "onStateChange" && data.info === 0) {
        cb.current.onEnded?.();
      } else if (data.event === "onError") {
        cb.current.onError?.(typeof data.info === "number" ? data.info : 0);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.clearInterval(handshake);
      window.removeEventListener("message", onMessage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow the parent's play and sound state without reloading.
  useEffect(() => {
    if (ready.current) send(playing ? "playVideo" : "pauseVideo");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
  useEffect(() => {
    if (ready.current) applyMute(muted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muted]);

  if (!hydrated) return null;

  return (
    <iframe
      ref={frame}
      className={className}
      src={src}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; web-share; fullscreen"
      allowFullScreen={controls}
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={() => post({ event: "listening" })}
    />
  );
});
