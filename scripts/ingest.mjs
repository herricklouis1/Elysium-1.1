#!/usr/bin/env node
// Builds data/feed.json from two sources:
//  - YouTube: the latest Shorts and videos of every channel in data/channels.json,
//    via YouTube's public RSS feeds (no API key), plus avatar/bio from the channel page.
//  - Instagram: the Reel links listed in data/instagram.json, enriched from each
//    Reel's public embed page (caption, creator, view/like counts).
// Videos are never downloaded or re-hosted: the site plays them through each
// platform's official embedded player, so views and credit go to the creator.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const channelsFile = path.join(root, "data", "channels.json");
const outFile = path.join(root, "data", "feed.json");
const igFile = path.join(root, "data", "instagram.json");
const igAvatarDir = path.join(root, "public", "ig");
const UA = "Mozilla/5.0 (compatible; ElysiumFeedBot/1.0)";

const decode = (s = "") =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const pick = (xml, re) => {
  const m = xml.match(re);
  return m ? decode(m[1].trim()) : "";
};

async function get(url) {
  const res = await fetch(url, {
    headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

async function ingestChannel({ id, topic }) {
  const xml = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`);
  const name = pick(xml, /<author>\s*<name>([^<]*)<\/name>/);
  const entries = xml.split("<entry>").slice(1);

  const all = entries.map((e) => {
    const videoId = pick(e, /<yt:videoId>([^<]*)<\/yt:videoId>/);
    const link = pick(e, /<link rel="alternate" href="([^"]*)"/);
    const desc = pick(e, /<media:description>([\s\S]*?)<\/media:description>/);
    return {
      id: videoId,
      title: pick(e, /<title>([^<]*)<\/title>/),
      description: desc.slice(0, 600),
      published: pick(e, /<published>([^<]*)<\/published>/),
      views: Number(pick(e, /<media:statistics views="(\d+)"/) || 0),
      likes: Number(pick(e, /<media:starRating count="(\d+)"/) || 0),
      isShort: link.includes("/shorts/"),
    };
  });

  let avatar = "";
  let about = "";
  let handle = "";
  try {
    const html = await get(`https://www.youtube.com/channel/${id}`);
    avatar = pick(html, /<meta property="og:image" content="([^"]*)"/);
    about = pick(html, /<meta property="og:description" content="([^"]*)"/);
    handle = pick(html, /"canonicalBaseUrl":"\/@([^"]+)"/) ||
      pick(html, /<link rel="alternate" href="https:\/\/www\.youtube\.com\/@([^"/]+)"/);
    if (avatar) avatar = avatar.replace(/=s\d+-/, "=s240-");
  } catch (err) {
    console.warn(`  ! profile fetch failed for ${name}: ${err.message}`);
  }

  const slug = slugify(handle ? decodeURIComponent(handle) : name) || id;

  return {
    channel: {
      id,
      slug,
      name,
      handle: handle ? `@${decodeURIComponent(handle)}` : "",
      avatar,
      about,
      topic,
      url: `https://www.youtube.com/channel/${id}`,
      platforms: ["youtube"],
    },
    shorts: all
      .filter((v) => v.isShort)
      .map(({ isShort, ...v }) => ({ ...v, platform: "youtube", channelId: id })),
    longform: all
      .filter((v) => !v.isShort)
      .map(({ isShort, ...v }) => ({ ...v, platform: "youtube", channelId: id })),
  };
}

/** Creators can disable embedding; YouTube's oEmbed endpoint answers 401/403 for those. */
async function embeddable(videoId) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${videoId}`,
      { headers: { "user-agent": UA } },
    );
    return res.status !== 401 && res.status !== 403 && res.status !== 404;
  } catch {
    return true; // network hiccup: keep it, the player shows a fallback if needed
  }
}

async function filterEmbeddable(videos) {
  const ok = [];
  const queue = [...videos];
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (queue.length) {
        const v = queue.shift();
        if (await embeddable(v.id)) ok.push(v);
      }
    }),
  );
  const keep = new Set(ok.map((v) => v.id));
  return videos.filter((v) => keep.has(v.id));
}

// ---------- Instagram ----------

const SHORTCODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** Instagram post IDs are time-based: the shortcode encodes when it was posted. */
function shortcodeDate(code) {
  let n = 0n;
  for (const ch of code) n = n * 64n + BigInt(SHORTCODE_ALPHABET.indexOf(ch));
  return new Date(Number(n >> 23n) + 1314220021721).toISOString();
}

function shortcodeOf(url) {
  const m = String(url).match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]+)/);
  return m ? m[1] : /^[\w-]{8,}$/.test(url) ? url : null;
}

async function fetchReel(code) {
  const html = await get(`https://www.instagram.com/reel/${code}/embed/`);
  const m = html.match(/"contextJSON":"((?:[^"\\]|\\.)*)"/);
  if (!m) throw new Error("no embed data (private, deleted or embedding disabled)");
  const ctx = JSON.parse(JSON.parse(`"${m[1]}"`));
  if (ctx.context?.copyright_blocked) throw new Error("copyright blocked");
  const media = ctx.gql_data?.shortcode_media;
  if (!media) throw new Error("no media data");
  if (!media.is_video) throw new Error("not a video");
  const caption = media.edge_media_to_caption?.edges?.[0]?.node?.text ?? "";
  const [first, ...rest] = caption.split("\n");
  return {
    id: `ig-${code}`,
    shortcode: code,
    title: (first || "Instagram Reel").slice(0, 140),
    description: rest.join("\n").trim().slice(0, 600),
    published: shortcodeDate(code),
    views: media.video_view_count ?? 0,
    likes: media.edge_liked_by?.count ?? 0,
    owner: media.owner?.username ?? "",
    avatar: media.owner?.profile_pic_url ?? "",
  };
}

/** Instagram's avatar URLs are signed and expire, so keep a local copy. */
async function saveAvatar(handle, url) {
  if (!url) return "";
  try {
    const res = await fetch(url, { headers: { "user-agent": UA } });
    if (!res.ok) return "";
    await mkdir(igAvatarDir, { recursive: true });
    await writeFile(path.join(igAvatarDir, `${handle}.jpg`), Buffer.from(await res.arrayBuffer()));
    return `/ig/${handle}.jpg`;
  } catch {
    return "";
  }
}

async function ingestInstagram(results) {
  let creators = [];
  try {
    creators = JSON.parse(await readFile(igFile, "utf8"));
  } catch {
    return;
  }
  for (const c of creators) {
    const handle = c.handle.replace(/^@/, "");
    const reels = [];
    let avatar = "";
    for (const link of c.reels ?? []) {
      const code = shortcodeOf(link);
      if (!code) {
        console.warn(`  ! not an Instagram link: ${link}`);
        continue;
      }
      try {
        const r = await fetchReel(code);
        if (!avatar) avatar = r.avatar;
        const { owner, avatar: _a, ...reel } = r;
        if (owner && owner.toLowerCase() !== handle.toLowerCase()) {
          console.warn(`  ! ${code} belongs to @${owner}, not @${handle}; listing it under @${owner}`);
        }
        reels.push({ ...reel, platform: "instagram", owner });
      } catch (err) {
        console.warn(`  ✗ ${code}: ${err.message}`);
      }
    }

    // Attach to the creator's YouTube channel when linked, otherwise make an Instagram-only creator.
    const linked = c.youtube && results.find((r) => r.channel.id === c.youtube);
    let channel;
    if (linked) {
      channel = linked.channel;
      channel.instagram = handle;
      channel.platforms = [...new Set([...(channel.platforms ?? []), "instagram"])];
    } else {
      channel = {
        id: `ig:${handle}`,
        slug: slugify(handle),
        name: c.name || handle,
        handle: `@${handle}`,
        avatar: await saveAvatar(handle, avatar),
        about: c.about ?? "",
        topic: c.topic ?? "Personal Finance",
        url: `https://www.instagram.com/${handle}/`,
        instagram: handle,
        platforms: ["instagram"],
      };
      results.push({ channel, shorts: [], longform: [] });
    }
    const target = results.find((r) => r.channel.id === channel.id);
    for (const { owner, ...reel } of reels) target.shorts.push({ ...reel, channelId: channel.id });
    console.log(`  ✓ ${("@" + handle + " (Instagram)").padEnd(28)} ${reels.length} reels`);
  }
}

async function main() {
  const list = JSON.parse(await readFile(channelsFile, "utf8"));
  const results = [];
  // small concurrency so we stay polite
  const queue = [...list];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const c = queue.shift();
        try {
          const r = await ingestChannel(c);
          console.log(`  ✓ ${r.channel.name.padEnd(28)} ${r.shorts.length} shorts, ${r.longform.length} videos`);
          results.push(r);
        } catch (err) {
          console.warn(`  ✗ ${c.id}: ${err.message}`);
        }
      }
    }),
  );

  await ingestInstagram(results);

  // keep channel order from channels.json (Instagram-only creators go last)
  const order = (id) => {
    const i = list.findIndex((c) => c.id === id);
    return i === -1 ? Infinity : i;
  };
  results.sort((a, b) => order(a.channel.id) - order(b.channel.id));

  // ensure unique slugs
  const seen = new Set();
  for (const r of results) {
    let s = r.channel.slug;
    while (seen.has(s)) s += "-1";
    r.channel.slug = s;
    seen.add(s);
  }

  const ytShorts = results.flatMap((r) => r.shorts.filter((v) => v.platform === "youtube"));
  const igReels = results.flatMap((r) => r.shorts.filter((v) => v.platform === "instagram"));
  const allShorts = ytShorts;
  const allVideos = results.flatMap((r) => r.longform);
  const shorts = await filterEmbeddable(allShorts);
  const videos = await filterEmbeddable(allVideos);
  const dropped = allShorts.length + allVideos.length - shorts.length - videos.length;
  if (dropped) console.log(`  – dropped ${dropped} video(s) whose creators disabled embedding`);

  const feed = {
    generatedAt: new Date().toISOString(),
    channels: results.map((r) => r.channel),
    shorts: [...shorts, ...igReels],
    videos,
  };

  if (feed.shorts.length === 0) {
    console.error("No shorts ingested; keeping the previous data/feed.json");
    process.exit(process.env.INGEST_STRICT ? 1 : 0);
  }
  await writeFile(outFile, JSON.stringify(feed, null, 2) + "\n");
  console.log(
    `\nWrote ${feed.channels.length} creators, ${shorts.length} YouTube Shorts, ${igReels.length} Instagram Reels, ${feed.videos.length} videos → data/feed.json`,
  );
}

main().catch((err) => {
  console.error(err);
  // never fail the build because YouTube was unreachable; the committed snapshot is used
  process.exit(process.env.INGEST_STRICT ? 1 : 0);
});
