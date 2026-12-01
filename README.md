# Elysium — the finance feed

> Elysium started as a Fidelity-style dashboard scaffold. That page now lives at `/dashboard`;
> the front page is a TikTok-style feed of finance videos from YouTube and Instagram.

A TikTok-style **For You** feed of finance Shorts, plus YouTube-style **channel pages**, all
statically generated.

## How the content works

Elysium doesn't host any video. `scripts/ingest.mjs` builds `data/feed.json` from two sources:

- **YouTube**: for every creator in [`data/channels.json`](data/channels.json), the latest uploads
  from YouTube's public RSS feed (no API key needed), split into Shorts and long-form videos,
  skipping anything whose creator has disabled embedding.
- **Instagram**: every Reel link in [`data/instagram.json`](data/instagram.json). The script reads
  each Reel's public embed page for its caption, creator, views and likes, and works out the post
  date from the link itself. Private, deleted, copyright-blocked and non-video posts are skipped.

Everything plays through each platform's official embedded player, so views, comments and credit
stay with the creators. YouTube Shorts autoplay in the feed; Instagram Reels show their cover and
load Instagram's player when tapped (Instagram's embed can't be autoplayed or controlled). Reel
covers are served through `/ig/cover/<shortcode>` because Instagram blocks its images from being
shown directly on other sites; that route only serves Reels that are in the feed.

```bash
npm run ingest   # refresh data/feed.json (also runs automatically before every build)
```

If YouTube can't be reached during a build, the committed `data/feed.json` is used as-is.

### Add or remove creators

Edit `data/channels.json`. Each entry is a YouTube channel ID (the `UC…` string in the
channel URL or page source) and a topic, which is used for filters and chips:

```json
{ "id": "UCV6KDgJskWaEckne5aPA0aQ", "topic": "Personal Finance" }
```

Then run `npm run ingest`.

### Add Instagram Reels

Instagram has no public feed of a creator's posts, so Reels are listed by link. Tap **Share →
Copy link** on any public Reel and paste it into [`data/instagram.json`](data/instagram.json):

```json
{
  "handle": "marktilbury",
  "name": "Mark Tilbury",
  "topic": "Wealth Building",
  "youtube": "UCxgAuX3XZROujMmGphN_scA",
  "reels": ["https://www.instagram.com/reel/DgQjbSaSDHy/"]
}
```

`youtube` is optional: set it to the creator's channel ID from `data/channels.json` and their
Reels join their existing creator page. Without it, the creator gets an Instagram-only page.

## Friends

Every friend gets a profile at `/u/<slug>` and their own For You at `/u/<slug>/fyp`. Edit
[`data/friends.json`](data/friends.json):

```json
{
  "slug": "alex",
  "name": "Alex",
  "emoji": "📈",
  "bio": "Index funds and chill.",
  "interests": ["Investing", "Personal Finance"],
  "follows": ["benfelixcsi", "andreijikh"],
  "picks": []
}
```

- `interests` are topics from `data/channels.json`: Personal Finance, Investing, Markets,
  Wealth Building, Debt & Budgeting, News.
- `follows` are channel slugs, the part after `/c/` in a channel page URL.
- `picks` are optional Short IDs they recommend. Picks lead their feed and fill their profile grid.

A friend's feed ranks every Short by followed creators first, then shared interests, then
freshness, and spaces out creators so one channel doesn't take over. Tapping **This is me** on a
profile makes that friend's ranking the home For You in that browser.

## Pages

| Route | What it is |
| --- | --- |
| `/` | For You: full-screen snap-scrolling Shorts from every creator, round-robined so no one dominates |
| `/s/[id]` | Shareable link: the For You feed starting at one Short |
| `/following` | The same feed, only creators you follow (saved in your browser) |
| `/c/[slug]` | Channel page, YouTube style: banner, avatar, bio, Follow, Home / Shorts / Videos tabs |
| `/c/[slug]/shorts/[id]` | That creator's Shorts as a swipeable feed |
| `/v/[id]` | Long-form watch page with an up-next list |
| `/videos` | YouTube-style grid of long-form videos with topic filters |
| `/explore` | Search, trending Shorts, creator directory by topic |
| `/saved` | Your saved and liked Shorts |
| `/friends` | Everyone in the crew |
| `/u/[slug]` | A friend's profile: who they follow, interests, top of their feed |
| `/u/[slug]/fyp` | That friend's personal For You |

## Feed controls

- Scroll, swipe, `↑`/`↓` or `j`/`k` to move between videos
- Tap to pause, double-tap to like
- `m` or the speaker button for sound (browsers require videos to start muted)
- The gold button toggles auto-advance; off means the current Short loops

Follows, likes and saves live in `localStorage`, per browser. No accounts yet.

## Develop

```bash
npm install
npm run dev
```

Next.js 16 (App Router) + Tailwind CSS 4. Every page is prerendered at build time.
