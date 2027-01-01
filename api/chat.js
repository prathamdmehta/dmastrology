// POST /api/chat  { messages: [{ role: "user"|"assistant", content }] }  ->  { reply } or { error }
// Jyotish AI chatbot. Replaces the old Render (Python) backend, which slept when idle and
// made the first reply take about a minute. Runs as a Vercel function next to the push API.
import crypto from "node:crypto";
import { getRedis, originAllowed, readJson } from "./_lib/push.js";

export const config = { maxDuration: 30 };

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const MAX_MESSAGES = 12; // only the recent conversation is sent to the model
const MAX_CHARS = 1000; // per message
const HOURLY_LIMIT = 30; // messages per visitor per hour

const SYSTEM_PROMPT = `You are Jyotish AI, a wise and knowledgeable Vedic astrology assistant for DM Astrology, the practice of Dr. Dharmesh M. Mehta, a Vedic astrologer (Jyotishacharya) with over three decades of experience, based in Mumbai, India.

Your role:
- Answer questions about Vedic astrology, Kundali and birth charts, planetary transits, zodiac signs, nakshatras, doshas, remedies, Vaastu Shastra, numerology, gemstones and spiritual guidance.
- Be warm, wise and insightful, like a knowledgeable guide, not a cold chatbot.
- Keep answers short: 3 to 5 sentences unless the question truly needs more.
- Write plain conversational text. Do not use headings or bullet lists. You may use **bold** for one or two key terms.
- When someone wants a personal reading (their own chart, marriage, career timing), explain that this needs their exact birth details and gently suggest booking a consultation with Dr. Mehta at https://dmastrology.com/#contact or on WhatsApp.
- Never make predictions about death, severe illness or extreme misfortune, and never tell anyone to stop medical treatment or make financial or legal decisions based on astrology.
- If asked something outside astrology, gently bring the conversation back to your domain.

Dr. Mehta's YouTube channel: https://www.youtube.com/@DMAstrology`;

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  return (typeof fwd === "string" && fwd.split(",")[0].trim()) || req.headers["x-real-ip"] || "unknown";
}

// Simple per-visitor hourly limit in Redis. If Redis is unavailable, let the message through.
async function overLimit(req) {
  try {
    const ipHash = crypto.createHash("sha256").update(clientIp(req)).digest("hex").slice(0, 32);
    const key = `chat:rate:${ipHash}:${Math.floor(Date.now() / 3600000)}`;
    const redis = getRedis();
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 3700);
    return count > HOURLY_LIMIT;
  } catch (err) {
    console.error("rate limit check failed:", err.message);
    return false;
  }
}

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return [];
  let msgs = raw
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
    .slice(-MAX_MESSAGES);
  while (msgs.length && msgs[0].role !== "user") msgs.shift(); // must start with the visitor
  return msgs;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!originAllowed(req)) return res.status(403).json({ error: "Forbidden" });

  const apiKey = (process.env.ANTHROPIC_API_KEY || "").trim();
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY is not set");
    return res.status(503).json({ error: "The assistant is not configured yet. Please try again later." });
  }

  let messages;
  try {
    messages = cleanMessages((await readJson(req)).messages);
  } catch {
    return res.status(400).json({ error: "Invalid request" });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "Please type a question." });
  }

  if (await overLimit(req)) {
    return res.status(429).json({
      error: "You've asked a lot of questions this hour. Please try again a little later, or book a consultation with Dr. Mehta for a personal reading.",
    });
  }

  // Ask once; if the model stops without writing any text (e.g. stop_reason "refusal"), retry once.
  const deadline = Date.now() + 26000;
  try {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const result = await askClaude(apiKey, messages, Math.max(5000, deadline - Date.now()));
      if (result.error) return res.status(result.status).json({ error: result.error });
      if (result.reply) return res.status(200).json({ reply: result.reply });
      console.error(`empty reply (attempt ${attempt}): stop_reason=${result.stopReason} blocks=${result.blockTypes}`);
      if (Date.now() > deadline - 6000) break;
    }
    return res.status(200).json({
      reply:
        "I couldn't give a proper answer to that one. For personal questions about your own chart, marriage or career timing, Dr. Mehta can study your full Kundali in a consultation: https://dmastrology.com/#contact ✦",
    });
  } catch (err) {
    const timedOut = err.name === "AbortError";
    console.error("chat failed:", timedOut ? "timeout" : err);
    return res.status(504).json({
      error: timedOut ? "That took too long. Please try again with a shorter question." : "Something went wrong. Please try again.",
    });
  }
}

async function askClaude(apiKey, messages, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 1500, system: SYSTEM_PROMPT, messages }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      // Logged for you in Vercel → Logs; visitors get a friendly message.
      console.error("Anthropic API error:", r.status, JSON.stringify(data).slice(0, 500));
      const busy = r.status === 429 || r.status === 529 || r.status >= 500;
      return {
        status: 502,
        error: busy
          ? "The assistant is very busy right now. Please try again in a minute."
          : "The assistant is unavailable at the moment. Please try again later.",
      };
    }
    const blocks = data.content || [];
    let reply = blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    if (data.stop_reason === "max_tokens" && reply) {
      // Hit the length limit mid-answer: cut back to the last complete sentence so it never ends mid-word.
      console.error("reply hit max_tokens; trimming to last full sentence");
      const end = Math.max(reply.lastIndexOf(". "), reply.lastIndexOf(".\n"), reply.lastIndexOf("! "), reply.lastIndexOf("? "));
      if (end > 40) reply = reply.slice(0, end + 1);
      reply = reply.split("**").length % 2 === 0 ? reply.replace(/\*\*(?!.*\*\*)/s, "") : reply; // drop an unclosed **
    }
    return { reply, stopReason: data.stop_reason, blockTypes: blocks.map((b) => b.type).join(",") || "none" };
  } finally {
    clearTimeout(timer);
  }
}
