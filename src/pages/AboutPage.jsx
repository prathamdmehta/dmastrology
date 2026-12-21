import PageShell, { pageStyles as S, Bullets, Breadcrumbs, BookingCta } from "./PageShell";
import { SERVICE_PAGES } from "../content/services";
import { CHANNEL_URL } from "../constants";

export default function AboutPage() {
  return (
    <PageShell>
      <Breadcrumbs items={[["Home", "/"], ["About", null]]} />
      <h1 style={S.h1}>About Dr. Dharmesh M. Mehta</h1>
      <p style={S.lead}>
        Jyotishacharya, Vedic astrologer and Vastu consultant with over three decades of practice.
      </p>

      <h2 style={S.h2}>Experience</h2>
      <p style={S.p}>
        Dr. Dharmesh M. Mehta is a professional consultant in Vedic Astrology, Vaastu Shastra, Feng Shui,
        Numerology, and Gems &amp; Colour Therapy. Over more than thirty years he has analysed thousands of
        Vedic birth charts for clients in India and around the world. He holds 40 degrees of qualification and
        has been recognised at national astrology conferences.
      </p>
      <p style={S.p}>
        He learned classical techniques such as the Navamsha from his guru, C. S. Patel, and combines them
        with a practical, motivating approach: the aim of a reading is to help you understand your strengths,
        choose the right timing and move forward with confidence.
      </p>

      <h2 style={S.h2}>Areas of guidance</h2>
      <Bullets
        items={[
          "Career and profession",
          "Marriage and relationships",
          "Education and children",
          "Life path, purpose of life and spiritual inclination",
          "Vastu for homes, businesses, industries and temples",
        ]}
      />

      <h2 style={S.h2}>Services</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1rem" }}>
        {SERVICE_PAGES.map((s) => (
          <a key={s.slug} href={`/services/${s.slug}`} style={{ ...S.card, textDecoration: "none" }}>
            <div style={{ fontSize: "1.4rem", color: "#D4A843" }}>{s.icon}</div>
            <div style={{ fontFamily: "'Cinzel', serif", color: "#E8D5B0", fontSize: "0.95rem", marginTop: "0.5rem" }}>
              {s.title}
            </div>
          </a>
        ))}
      </div>

      <h2 style={S.h2}>Teaching on YouTube</h2>
      <p style={S.p}>
        Through the{" "}
        <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer" style={S.link}>
          DM Astrology YouTube channel
        </a>{" "}
        Dr. Mehta has published 750+ videos on Vedic astrology, followed by over 57,000 subscribers. Start with
        his <a href="/videos" style={S.link}>most popular lessons</a>.
      </p>

      <BookingCta />
    </PageShell>
  );
}
