import PageShell, { pageStyles as S, Bullets, Breadcrumbs, BookingCta } from "./PageShell";
import { SERVICE_PAGES } from "../content/services";
import { VIDEO_PAGES } from "../content/videos";
import { PLANS } from "../constants";

export default function ServicePage({ slug }) {
  const s = SERVICE_PAGES.find((x) => x.slug === slug);
  const plans = PLANS.filter((p) => s.plans.includes(p.name));
  const videos = VIDEO_PAGES.filter((v) => s.relatedVideos.includes(v.slug));
  const others = SERVICE_PAGES.filter((x) => x.slug !== slug);

  return (
    <PageShell>
      <Breadcrumbs items={[["Home", "/"], ["Services", "/#services"], [s.title, null]]} />
      <h1 style={S.h1}>{s.title}</h1>
      <p style={S.lead}>{s.intro}</p>

      {s.sections.map((sec) => (
        <section key={sec.heading}>
          <h2 style={S.h2}>{sec.heading}</h2>
          {sec.text && <p style={S.p}>{sec.text}</p>}
          {sec.list && <Bullets items={sec.list} />}
        </section>
      ))}

      {plans.length > 0 && (
        <section>
          <h2 style={S.h2}>Consultation options &amp; fees</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1rem" }}>
            {plans.map((p) => (
              <div key={p.name} style={S.card}>
                <h3 style={{ fontFamily: "'Cinzel', serif", color: "#E8D5B0", fontSize: "0.95rem", fontWeight: 600 }}>
                  {p.icon} {p.name}
                </h3>
                <div style={{ fontFamily: "'Cinzel', serif", color: "#D4A843", fontSize: "1.25rem", margin: "0.5rem 0 0.2rem" }}>
                  {p.price}
                  {p.usdPrice && <span style={{ fontSize: "0.8rem", color: "#9b7e4f" }}> · {p.usdPrice}</span>}
                </div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", color: "#9b7e4f", fontStyle: "italic" }}>{p.period}</div>
              </div>
            ))}
          </div>
          <p style={{ ...S.p, fontSize: "1rem", marginTop: "0.8rem" }}>
            See <a href="/#pricing" style={S.link}>all consultation options</a>.
          </p>
        </section>
      )}

      <section>
        <h2 style={S.h2}>Frequently asked questions</h2>
        {s.faqs.map((f) => (
          <div key={f.q} style={{ marginBottom: "1.2rem" }}>
            <h3 style={{ fontFamily: "'Cinzel', serif", color: "#E8D5B0", fontSize: "0.98rem", fontWeight: 600, marginBottom: "0.3rem" }}>
              {f.q}
            </h3>
            <p style={S.p}>{f.a}</p>
          </div>
        ))}
      </section>

      {videos.length > 0 && (
        <section>
          <h2 style={S.h2}>Learn more from Dr. Mehta</h2>
          <ul style={{ margin: 0 }}>
            {videos.map((v) => (
              <li key={v.slug} style={S.li}>
                <span style={{ position: "absolute", left: 0, color: "#D4A843" }}>▶</span>
                <a href={`/videos/${v.slug}`} style={S.link}>
                  {v.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <BookingCta />

      <section>
        <h2 style={S.h2}>Other services</h2>
        <p style={S.p}>
          {others.map((o, i) => (
            <span key={o.slug}>
              {i > 0 && " · "}
              <a href={`/services/${o.slug}`} style={S.link}>
                {o.title}
              </a>
            </span>
          ))}
        </p>
      </section>
    </PageShell>
  );
}
