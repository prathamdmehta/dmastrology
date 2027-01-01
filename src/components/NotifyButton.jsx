import { useEffect, useState } from "react";

// Public VAPID key (safe to publish). The private key lives only in Vercel's environment variables.
const VAPID_PUBLIC_KEY = "BOMn3Hi2HpR7lz8TtQ5zirYl_jnSKrse2NtkELY9pHk1KHBv2vDAW69kGESnt1CLyEy9xXJ0ynNWLt_JUdCsxoA";

function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

function detect() {
  if (typeof window === "undefined") return "loading";
  const ua = navigator.userAgent;
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (isIOS && !standalone) return "ios-install"; // iPhone: push only works from the Home Screen app
  if (!supported) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  return "ready";
}

/**
 * "Get notified of new videos" button.
 * Renders the same placeholder on the server and first client render (avoids hydration mismatch),
 * then works out what the browser supports.
 */
export default function NotifyButton({ align = "center" }) {
  const [state, setState] = useState("loading"); // loading | ready | subscribed | denied | unsupported | ios-install | busy | error
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const s = detect();
    setState(s);
    if (s !== "ready") return;
    // Check in the background whether this browser is already subscribed (can be slow or never resolve on some browsers).
    let cancelled = false;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => !cancelled && sub && setState((cur) => (cur === "ready" ? "subscribed" : cur)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const subscribe = async () => {
    setState("busy");
    setMsg("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setState(permission === "denied" ? "denied" : "ready");
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }));
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
      if (!res.ok) throw new Error("server");
      setState("subscribed");
      setMsg("You'll get a short astrology tip every morning and an alert when Dr. Mehta uploads a new video.");
    } catch (err) {
      setState("error");
      const isBrave = !!(navigator.brave && (await navigator.brave.isBrave().catch(() => false)));
      if (isBrave) {
        setMsg("Brave blocks notifications by default. Open brave://settings/privacy, turn on \"Use Google services for push messaging\", restart Brave and try again — or open this site in Chrome.");
      } else if (err && err.message === "server") {
        setMsg("Couldn't reach the server. Please try again in a moment.");
      } else {
        setMsg("Couldn't turn on notifications in this browser. Please try again, or open this site in Chrome.");
      }
    }
  };

  const unsubscribe = async () => {
    setState("busy");
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => {});
        await sub.unsubscribe();
      }
      setState("ready");
      setMsg("Notifications turned off.");
    } catch {
      setState("subscribed");
    }
  };

  const wrap = { textAlign: align, margin: "1.2rem 0" };
  const note = { fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem", color: "#9b7e4f", fontStyle: "italic", marginTop: "0.6rem" };

  if (state === "loading" || state === "unsupported") return <div style={wrap} aria-hidden="true" />;

  if (state === "ios-install")
    return (
      <div style={wrap}>
        <p style={{ ...note, fontStyle: "normal", color: "#c9b48a" }}>
          🔔 To get daily tips and new-video alerts on iPhone, tap <b>Share</b> → <b>Add to Home Screen</b>, then open DM
          Astrology from your Home Screen.
        </p>
      </div>
    );

  if (state === "denied")
    return (
      <div style={wrap}>
        <p style={note}>Notifications are blocked for this site. You can allow them in your browser or phone settings.</p>
      </div>
    );

  return (
    <div style={wrap}>
      {state === "subscribed" ? (
        <button className="btn-outline" onClick={unsubscribe}>
          🔔 Notifications on · Turn off
        </button>
      ) : (
        <button className="btn-gold" onClick={subscribe} disabled={state === "busy"}>
          {state === "busy" ? "Please wait…" : "🔔 Get daily tips & new video alerts"}
        </button>
      )}
      {msg && <p style={note}>{msg}</p>}
    </div>
  );
}
