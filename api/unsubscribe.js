// POST /api/unsubscribe  { endpoint }  -> removes a browser's push subscription
import { originAllowed, readJson, removeSubscription } from "./_lib/push.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!originAllowed(req)) return res.status(403).json({ error: "Forbidden" });
  try {
    const { endpoint } = await readJson(req);
    if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) return res.status(400).json({ error: "Invalid endpoint" });
    await removeSubscription(endpoint);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("unsubscribe failed:", err);
    return res.status(500).json({ error: "Could not remove subscription" });
  }
}
