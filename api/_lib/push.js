// Shared helpers for the push-notification API (Vercel serverless functions).
// Files in api/_lib are not exposed as endpoints (Vercel skips paths starting with _).
import crypto from "node:crypto";
import { Redis } from "@upstash/redis";
import { sendNotification, setVapidDetails } from "web-push";

const SUBS_KEY = "push:subscriptions"; // Redis hash: sha256(endpoint) -> subscription JSON

let redis;
export function getRedis() {
  if (redis) return redis;
  // Works with both the Vercel Marketplace (KV_*) and Upstash (UPSTASH_*) variable names.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Redis is not configured (KV_REST_API_URL / KV_REST_API_TOKEN missing)");
  redis = new Redis({ url, token });
  return redis;
}

// Wrapped in an object so tests can replace `send` without touching the network.
export const pushSender = { send: sendNotification };

export function configureWebPush() {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) throw new Error("VAPID keys are not configured");
  setVapidDetails(VAPID_SUBJECT || "mailto:jyotishdharmesh@gmail.com", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  return pushSender;
}

export const idFor = (endpoint) => crypto.createHash("sha256").update(endpoint).digest("hex");

export function isValidSubscription(s) {
  return (
    s &&
    typeof s.endpoint === "string" &&
    s.endpoint.startsWith("https://") &&
    s.endpoint.length < 1000 &&
    s.keys &&
    typeof s.keys.p256dh === "string" &&
    typeof s.keys.auth === "string"
  );
}

export async function saveSubscription(sub) {
  const clean = { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } };
  await getRedis().hset(SUBS_KEY, { [idFor(sub.endpoint)]: JSON.stringify(clean) });
}

export async function removeSubscription(endpoint) {
  await getRedis().hdel(SUBS_KEY, idFor(endpoint));
}

export async function allSubscriptions() {
  const all = (await getRedis().hgetall(SUBS_KEY)) || {};
  return Object.entries(all).map(([id, v]) => [id, typeof v === "string" ? JSON.parse(v) : v]);
}

export async function removeById(ids) {
  if (ids.length) await getRedis().hdel(SUBS_KEY, ...ids);
}

// Only accept requests from the site itself (and local development).
const ALLOWED_ORIGINS = [/^https:\/\/(www\.)?dmastrology\.com$/, /^https:\/\/[a-z0-9-]+\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];
export function originAllowed(req) {
  const origin = req.headers.origin;
  return typeof origin === "string" && ALLOWED_ORIGINS.some((re) => re.test(origin));
}

export async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}
