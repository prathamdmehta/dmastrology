// POST /api/notify  (Authorization: Bearer <NOTIFY_SECRET>)
// Body: { title, body, url, image? }  -> sends a push notification to every subscriber.
// Called by the GitHub Actions workflows; never from the browser.
import crypto from "node:crypto";
import { allSubscriptions, configureWebPush, readJson, removeById } from "./_lib/push.js";

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const secret = process.env.NOTIFY_SECRET;
  const auth = req.headers.authorization || "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { title, body, url, image } = await readJson(req);
    if (!title || typeof title !== "string") return res.status(400).json({ error: "title is required" });

    const sender = configureWebPush();
    const payload = JSON.stringify({
      title: title.slice(0, 120),
      body: typeof body === "string" ? body.slice(0, 240) : "",
      url: typeof url === "string" && /^https:\/\//.test(url) ? url : "https://dmastrology.com/",
      image: typeof image === "string" && /^https:\/\//.test(image) ? image : undefined,
    });

    const subs = await allSubscriptions();
    let sent = 0;
    const expired = [];
    // Send in small batches so a large list doesn't open thousands of connections at once.
    for (let i = 0; i < subs.length; i += 50) {
      await Promise.all(
        subs.slice(i, i + 50).map(async ([id, sub]) => {
          try {
            await sender.send(sub, payload, { TTL: 60 * 60 * 24 * 3, urgency: "normal" });
            sent++;
          } catch (err) {
            if (err.statusCode === 404 || err.statusCode === 410) expired.push(id); // subscription no longer valid
            else console.error("push failed:", err.statusCode, err.body);
          }
        })
      );
    }
    await removeById(expired);
    return res.status(200).json({ ok: true, subscribers: subs.length, sent, removed: expired.length });
  } catch (err) {
    console.error("notify failed:", err);
    // Only reachable with the secret, so it's safe to say what went wrong (never echoes key values).
    return res.status(500).json({ error: "Could not send notifications", reason: String(err.message || err).slice(0, 200) });
  }
}
