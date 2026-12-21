import { WHATSAPP, EMAIL } from "../constants";

export const pageStyles = {
  wrap: { padding: "8.5rem 5% 5rem", background: "linear-gradient(180deg,#070C1C 0%,#040612 40%)" },
  inner: { maxWidth: 860, margin: "0 auto" },
  crumbs: {
    fontFamily: "'Cinzel', serif",
    fontSize: "0.65rem",
    letterSpacing: "0.14em",
    color: "#9b7e4f",
    marginBottom: "1.4rem",
    textTransform: "uppercase",
  },
  h1: {
    fontFamily: "'Cinzel', serif",
    fontSize: "clamp(1.9rem, 4.5vw, 3rem)",
    fontWeight: 700,
    color: "#E8D5B0",
    lineHeight: 1.2,
    letterSpacing: "0.03em",
    marginBottom: "1.2rem",
  },
  lead: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.3rem",
    fontStyle: "italic",
    color: "#c9b48a",
    lineHeight: 1.7,
    marginBottom: "2.5rem",
  },
  h2: {
    fontFamily: "'Cinzel', serif",
    fontSize: "1.3rem",
    fontWeight: 600,
    color: "#D4A843",
    letterSpacing: "0.05em",
    margin: "2.6rem 0 0.9rem",
  },
  p: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.18rem",
    color: "#E8D5B0",
    lineHeight: 1.8,
    marginBottom: "1rem",
  },
  li: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.15rem",
    color: "#E8D5B0",
    lineHeight: 1.7,
    marginBottom: "0.45rem",
    paddingLeft: "1.4rem",
    position: "relative",
    listStyle: "none",
  },
  link: { color: "#D4A843", textDecoration: "underline", textUnderlineOffset: 3 },
  card: {
    background: "rgba(212,168,67,0.04)",
    border: "1px solid rgba(212,168,67,0.18)",
    borderRadius: 12,
    padding: "1.4rem 1.5rem",
  },
};

export function Bullets({ items }) {
  return (
    <ul style={{ margin: "0 0 1rem" }}>
      {items.map((t) => (
        <li key={t} style={pageStyles.li}>
          <span style={{ position: "absolute", left: 0, color: "#D4A843" }}>✦</span>
          {t}
        </li>
      ))}
    </ul>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" style={pageStyles.crumbs}>
      {items.map(([label, href], i) => (
        <span key={label}>
          {i > 0 && <span style={{ margin: "0 0.5rem", opacity: 0.6 }}>/</span>}
          {href ? (
            <a href={href} style={{ color: "#9b7e4f", textDecoration: "none" }}>
              {label}
            </a>
          ) : (
            <span style={{ color: "#D4A843" }}>{label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function BookingCta({ heading = "Book a consultation with Dr. Mehta" }) {
  return (
    <div style={{ ...pageStyles.card, marginTop: "3rem", textAlign: "center", padding: "2rem 1.5rem" }}>
      <h2 style={{ ...pageStyles.h2, margin: "0 0 0.6rem" }}>{heading}</h2>
      <p style={{ ...pageStyles.p, marginBottom: "1.4rem" }}>
        Online, on call, by email or in person. Share your birth details and questions to get started.
      </p>
      <div style={{ display: "flex", gap: "0.8rem", justifyContent: "center", flexWrap: "wrap" }}>
        <a className="btn-gold" href="/#contact" style={{ textDecoration: "none" }}>
          Book a Consultation
        </a>
        <a className="btn-outline" href={WHATSAPP} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          WhatsApp
        </a>
        <a className="btn-outline" href={`mailto:${EMAIL}`} style={{ textDecoration: "none" }}>
          Email
        </a>
      </div>
    </div>
  );
}

export default function PageShell({ children }) {
  return (
    <main style={pageStyles.wrap}>
      <article style={pageStyles.inner}>{children}</article>
    </main>
  );
}
