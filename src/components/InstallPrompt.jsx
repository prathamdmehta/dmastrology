import { useEffect, useState } from "react";

const DISMISS_KEY = "dm-install-dismissed";

function wasDismissed() {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Small "Install the app" banner.
 * - Android / desktop Chrome & Edge: uses the browser's install prompt.
 * - iPhone / iPad Safari: shows how to use "Add to Home Screen" (iOS has no install prompt).
 * Hidden when already installed or after the visitor closes it.
 */
export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [showIOS, setShowIOS] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    if (standalone || wasDismissed()) return;

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const ua = window.navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua) || (ua.includes("Macintosh") && "ontouchend" in document);
    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    if (isIOS && isSafari) {
      const t = setTimeout(() => {
        setShowIOS(true);
        setHidden(false);
      }, 4000);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onPrompt);
        window.removeEventListener("appinstalled", onInstalled);
      };
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage unavailable: just hide for this visit */
    }
  };

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setHidden(true);
  };

  if (hidden) return null;

  return (
    <div
      role="dialog"
      aria-label="Install DM Astrology app"
      style={{
        position: "fixed",
        left: "1rem",
        bottom: "1rem",
        zIndex: 1000,
        maxWidth: "min(340px, calc(100vw - 7rem))",
        background: "rgba(10,12,32,0.97)",
        border: "1px solid rgba(212,168,67,0.35)",
        borderRadius: 10,
        padding: "0.9rem 1rem",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        display: "flex",
        gap: "0.8rem",
        alignItems: "center",
        animation: "fadeUp 0.5s ease both",
      }}
    >
      <img src="/pwa-192x192.png" alt="" width="44" height="44" style={{ borderRadius: 10, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: "0.8rem", color: "#D4A843", letterSpacing: "0.08em" }}>
          DM ASTROLOGY APP
        </div>
        {showIOS ? (
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "0.95rem", color: "#E8D5B0", lineHeight: 1.3 }}>
            Tap <b>Share</b> then <b>Add to Home Screen</b>
          </div>
        ) : (
          <button
            className="btn-gold"
            style={{ marginTop: "0.4rem", padding: "0.45rem 1rem", fontSize: "0.65rem" }}
            onClick={install}
          >
            Install App
          </button>
        )}
      </div>
      <button
        onClick={dismiss}
        aria-label="Close"
        style={{ background: "none", border: "none", color: "#9b7e4f", fontSize: "1.2rem", cursor: "pointer", alignSelf: "flex-start" }}
      >
        ×
      </button>
    </div>
  );
}
