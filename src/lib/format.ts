export function compact(n: number): string {
  if (!n) return "0";
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

/** Relative time measured against `now` (pass the feed snapshot time for stable SSR output). */
export function timeAgo(iso: string, now: string | number = Date.now()): string {
  const diff = (new Date(now).getTime() - new Date(iso).getTime()) / 1000;
  for (const [unit, secs] of UNITS) {
    if (Math.abs(diff) >= secs) {
      const n = Math.floor(diff / secs);
      return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
    }
  }
  return "just now";
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Pull $TICKERS and #hashtags out of a title/description for the caption chips. */
export function extractTags(text: string): { tickers: string[]; hashtags: string[] } {
  const tickers = [...new Set(text.match(/\$[A-Z]{1,5}\b/g) ?? [])].slice(0, 3);
  const hashtags = [...new Set((text.match(/#[\p{L}\p{N}_]+/gu) ?? []).map((h) => h.toLowerCase()))].slice(0, 4);
  return { tickers, hashtags };
}

/** Strip hashtags from a title so the caption reads cleanly (tags are shown as chips). */
export function cleanTitle(title: string): string {
  return title.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s{2,}/g, " ").trim() || title;
}

type Source = { id: string; platform?: "youtube" | "instagram"; shortcode?: string };

/** Vertical cover image for a Short or Reel (Instagram covers come through our /ig/cover route). */
export function shortThumb(v: Source) {
  if (v.platform === "instagram") return `/ig/cover/${v.shortcode}`;
  return `https://i.ytimg.com/vi/${v.id}/oardefault.jpg`;
}

/** The original post on its platform (comments, sharing, full experience). */
export function sourceUrl(v: Source) {
  if (v.platform === "instagram") return `https://www.instagram.com/reel/${v.shortcode}/`;
  return `https://www.youtube.com/shorts/${v.id}`;
}

export function platformName(v: Source) {
  return v.platform === "instagram" ? "Instagram" : "YouTube";
}

export function videoThumb(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** Stable pseudo-random hue per string, used for generated channel banners. */
export function hueOf(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}
