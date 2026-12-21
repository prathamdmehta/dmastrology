import { useState } from "react";

// Real links (crawlable by Google). On the home page, section links scroll smoothly instead of reloading.
const LINKS = [
  { label: "Home", href: "/", key: "home" },
  { label: "About", href: "/about", key: "about" },
  { label: "Services", href: "/#services", key: "services" },
  { label: "Videos", href: "/videos", key: "videos" },
  { label: "Pricing", href: "/#pricing", key: "pricing" },
  { label: "Contact", href: "/#contact", key: "contact" },
];

export default function Navigation({ scrolled, activeNav, isHome, scrollTo }) {
  const [open, setOpen] = useState(false);

  const isActive = (key) =>
    activeNav === key || (key === "videos" && activeNav === "video") || (key === "services" && activeNav === "service");

  const onLink = (e, href) => {
    setOpen(false);
    if (isHome && (href === "/" || href.startsWith("/#"))) {
      e.preventDefault();
      scrollTo(href === "/" ? "home" : href.slice(2));
    }
  };

  const solid = scrolled || open || !isHome;

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 999,
        padding: "1.1rem 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        background: solid ? "rgba(4,6,18,0.96)" : "transparent",
        backdropFilter: solid ? "blur(18px)" : "none",
        borderBottom: solid ? "1px solid rgba(212,168,67,0.12)" : "none",
        transition: "all 0.4s ease",
      }}
    >
      <a href="/" onClick={(e) => onLink(e, "/")} style={{ textDecoration: "none" }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: "1.05rem", fontWeight: 700, color: "#D4A843", letterSpacing: "0.12em" }}>
          DM ASTROLOGY
        </div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "0.65rem", color: "#b99a6a", letterSpacing: "0.3em", fontStyle: "italic" }}>
          DR. DHARMESH M. MEHTA
        </div>
      </a>

      <div className="nav-links" style={{ display: "flex", gap: "0.2rem", alignItems: "center" }}>
        {LINKS.map((l) => (
          <a
            key={l.key}
            href={l.href}
            className={`nav-item ${isActive(l.key) ? "active" : ""}`}
            onClick={(e) => onLink(e, l.href)}
            style={{ textDecoration: "none" }}
          >
            {l.label}
          </a>
        ))}
        <a
          href="/#contact"
          className="btn-gold"
          style={{ marginLeft: "1.2rem", padding: "0.6rem 1.5rem", fontSize: "0.68rem", textDecoration: "none" }}
          onClick={(e) => onLink(e, "/#contact")}
        >
          Book Now
        </a>
      </div>

      {/* Mobile menu (the desktop links are hidden below 580px) */}
      <button
        className="nav-burger"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ background: "none", border: "1px solid rgba(212,168,67,0.4)", borderRadius: 6, color: "#D4A843", fontSize: "1.2rem", width: 42, height: 38, cursor: "pointer" }}
      >
        {open ? "×" : "☰"}
      </button>
      {open && (
        <div className="nav-mobile" style={{ width: "100%", display: "flex", flexDirection: "column", padding: "0.8rem 0 0.4rem" }}>
          {LINKS.map((l) => (
            <a
              key={l.key}
              href={l.href}
              onClick={(e) => onLink(e, l.href)}
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "0.85rem",
                letterSpacing: "0.12em",
                color: isActive(l.key) ? "#D4A843" : "#E8D5B0",
                textDecoration: "none",
                padding: "0.75rem 0",
                borderBottom: "1px solid rgba(212,168,67,0.08)",
              }}
            >
              {l.label}
            </a>
          ))}
          <a href="/#contact" className="btn-gold" onClick={(e) => onLink(e, "/#contact")} style={{ marginTop: "0.9rem", textAlign: "center", textDecoration: "none" }}>
            Book Now
          </a>
        </div>
      )}
    </nav>
  );
}
