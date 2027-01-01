// POST /api/subscribe  { subscription }  -> saves a browser's push subscription
import { isValidSubscription, originAllowed, readJson, saveSubscription } from "./_lib/push.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!originAllowed(req)) return res.status(403).json({ error: "Forbidden" });
  try {
    const { subscription } = await readJson(req);
    if (!isValidSubscription(subscription)) return res.status(400).json({ error: "Invalid subscription" });
    await saveSubscription(subscription);
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error("subscribe failed:", err);
    return res.status(500).json({ error: "Could not save subscription" });
  }
}
