import { getAllShorts } from "@/lib/feed";

// Instagram's image CDN refuses to be displayed on other sites
// (Cross-Origin-Resource-Policy: same-origin), so Reel covers are served
// through this route. Only Reels that are in the feed are allowed, so this
// can't be used as a general-purpose proxy.
const known = new Set(getAllShorts().flatMap((s) => (s.shortcode ? [s.shortcode] : [])));

export async function GET(_req: Request, ctx: RouteContext<"/ig/cover/[code]">) {
  const { code } = await ctx.params;
  if (!known.has(code)) return new Response("Not found", { status: 404 });

  const res = await fetch(`https://www.instagram.com/p/${code}/media/?size=l`, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; ElysiumFeedBot/1.0)" },
    redirect: "follow",
  });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) return new Response("Cover unavailable", { status: 502 });

  return new Response(res.body, {
    headers: {
      "content-type": type,
      // Browsers keep it a day; Vercel's CDN serves it for a day and refreshes in the background for a week.
      "cache-control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
