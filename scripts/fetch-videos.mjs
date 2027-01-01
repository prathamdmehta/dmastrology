// Fetches the latest uploads from the DM Astrology YouTube channel's public RSS
// feed and writes them to src/data/latest-videos.json. Runs before every build,
// so each deploy shows the most recently uploaded videos. Shorts are skipped.
// If YouTube can't be reached, the existing JSON is kept and the build goes on.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CHANNEL_ID = "UCbyEzozqWRHSwKd0KHB4WHg";
const COUNT = 8;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outPath = path.join(root, "src/data/latest-videos.json");

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const formatViews = (n) => {
  if (n >= 1e6) return `${+(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${+(n / 1e3).toFixed(1)}K`;
  return String(n);
};

// youtube.com/shorts/<id> answers 200 for a Short and redirects to /watch for a
// normal video. The consent cookie skips the EU cookie-consent redirect.
async function isShort(id) {
  try {
    const res = await fetch(`https://www.youtube.com/shorts/${id}`, {
      method: "HEAD",
      redirect: "manual",
      headers: { Cookie: "SOCS=CAI; CONSENT=YES+" },
    });
    return res.status === 200;
  } catch {
    return false;
  }
}

try {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
  if (!res.ok) throw new Error(`feed returned HTTP ${res.status}`);
  const xml = await res.text();

  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: e.match(/<yt:videoId>([^<]+)/)?.[1],
    title: decode(e.match(/<title>([^<]*)/)?.[1] ?? ""),
    published: e.match(/<published>([^<]+)/)?.[1],
    views: Number(e.match(/<media:statistics views="(\d+)"/)?.[1] ?? 0),
  }));

  entries.sort((a, b) => new Date(b.published) - new Date(a.published));

  const videos = [];
  for (const v of entries) {
    if (!v.id || (await isShort(v.id))) continue;
    videos.push({
      title: v.title,
      views: formatViews(v.views),
      url: `https://youtu.be/${v.id}`,
      published: v.published,
    });
    if (videos.length === COUNT) break;
  }
  if (videos.length === 0) throw new Error("no videos found in feed");

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(videos, null, 2) + "\n");
  console.log(`Saved ${videos.length} latest videos to src/data/latest-videos.json`);
} catch (err) {
  if (!fs.existsSync(outPath)) throw err;
  console.warn(`Could not refresh videos (${err.message}); keeping the saved list.`);
}
