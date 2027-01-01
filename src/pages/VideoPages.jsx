import { useState } from "react";
import PageShell, { pageStyles as S, Bullets, Breadcrumbs, BookingCta } from "./PageShell";
import { VIDEO_PAGES } from "../content/videos";
import { CHANNEL_URL } from "../constants";
import NotifyButton from "../components/NotifyButton";

const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const formatDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

function DataTable({ columns, rows }) {
  const cell = { padding: "0.6rem 0.8rem", borderBottom: "1px solid rgba(212,168,67,0.12)", textAlign: "left", verticalAlign: "top" };
  return (
    <div style={{ overflowX: "auto", margin: "0.4rem 0 1.2rem", border: "1px solid rgba(212,168,67,0.18)", borderRadius: 10 }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Cormorant Garamond', serif", fontSize: "1.05rem", color: "#E8D5B0", minWidth: columns.length > 2 ? 520 : 0 }}>
        <thead>
          <tr style={{ background: "rgba(212,168,67,0.08)" }}>
            {columns.map((c) => (
              <th key={c} style={{ ...cell, fontFamily: "'Cinzel', serif", fontSize: "0.72rem", letterSpacing: "0.1em", color: "#D4A843", fontWeight: 600 }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j} style={{ ...cell, color: j === 0 ? "#E8D5B0" : "#c9b48a", fontWeight: j === 0 ? 600 : 400 }}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Shows the thumbnail first and loads the YouTube player only on click (keeps pages fast). */
function LiteYouTube({ id, title }) {
  const [play, setPlay] = useState(false);
  return (
    <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 12, overflow: "hidden", background: "#000", border: "1px solid rgba(212,168,67,0.25)" }}>
      {play ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
        />
      ) : (
        <button
          onClick={() => setPlay(true)}
          aria-label={`Play video: ${title}`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, padding: 0, cursor: "pointer", background: "none" }}
        >
          <img src={thumb(id)} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <span className="video-thumb-play" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
            <span style={{ display: "block", borderLeft: "14px solid #fff", borderTop: "8px solid transparent", borderBottom: "8px solid transparent", marginLeft: 3 }} />
          </span>
        </button>
      )}
    </div>
  );
}

function VideoCard({ v }) {
  return (
    <a href={`/videos/${v.slug}`} className="video-card" style={{ textDecoration: "none" }}>
      <img src={thumb(v.youtubeId)} alt={v.title} loading="lazy" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: "0.62rem", letterSpacing: "0.12em", color: "#9b7e4f", padding: "0.9rem 1rem 0" }}>
        {formatDate(v.uploadDate).toUpperCase()}
      </div>
      <h3 style={{ fontFamily: "'Cinzel', serif", fontSize: "0.92rem", color: "#E8D5B0", fontWeight: 600, lineHeight: 1.4, padding: "0.4rem 1rem 0.3rem" }}>
        {v.title}
      </h3>
      <p style={{ fontFamily: "'Cormorant Garamond', serif", color: "#9b7e4f", fontSize: "1rem", lineHeight: 1.45, padding: "0 1rem 1rem" }}>
        {v.metaDescription}
      </p>
    </a>
  );
}

export function VideosIndexPage() {
  return (
    <PageShell>
      <Breadcrumbs items={[["Home", "/"], ["Videos", null]]} />
      <h1 style={S.h1}>Vedic Astrology Lessons by Dr. Dharmesh M. Mehta</h1>
      <p style={S.lead}>
        The most recent and most-watched lessons from the DM Astrology YouTube channel, each with a written
        summary of the key points.
      </p>
      <NotifyButton align="left" />
      {[
        ["recent", "Most Recent"],
        ["popular", "Most Watched"],
      ].map(([group, label]) => (
        <section key={group}>
          <h2 style={S.h2}>{label}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1.5rem" }}>
            {VIDEO_PAGES.filter((v) => v.group === group).map((v) => (
              <VideoCard key={v.slug} v={v} />
            ))}
          </div>
        </section>
      ))}
      <p style={{ ...S.p, marginTop: "2rem" }}>
        More than 750 videos are on the{" "}
        <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer" style={S.link}>
          DM Astrology YouTube channel
        </a>
        .
      </p>
      <BookingCta />
    </PageShell>
  );
}

export function VideoPage({ slug }) {
  const v = VIDEO_PAGES.find((x) => x.slug === slug);
  const related = VIDEO_PAGES.filter((x) => v.related.includes(x.slug));
  return (
    <PageShell>
      <Breadcrumbs items={[["Home", "/"], ["Videos", "/videos"], [v.title, null]]} />
      <h1 style={S.h1}>{v.title}</h1>
      <p style={S.lead}>{v.summary}</p>

      <LiteYouTube id={v.youtubeId} title={v.videoTitle} />
      <p style={{ ...S.p, fontSize: "0.95rem", color: "#9b7e4f", marginTop: "0.6rem" }}>
        {formatDate(v.uploadDate)} · Video in {v.language} ·{" "}
        <a href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noopener noreferrer" style={S.link}>
          Watch on YouTube
        </a>
      </p>

      {v.sections.map((sec) => (
        <section key={sec.heading}>
          <h2 style={S.h2}>{sec.heading}</h2>
          {sec.table && !sec.text && <DataTable {...sec.table} />}
          {sec.text && <p style={S.p}>{sec.text}</p>}
          {sec.table && sec.text && <DataTable {...sec.table} />}
          {sec.list && <Bullets items={sec.list} />}
          {sec.note && <p style={{ ...S.p, fontStyle: "italic", color: "#c9b48a" }}>{sec.note}</p>}
        </section>
      ))}

      <section style={{ ...S.card, marginTop: "2.5rem" }}>
        <h2 style={{ ...S.h2, marginTop: 0 }}>Key takeaways</h2>
        <Bullets items={v.takeaways} />
      </section>

      <BookingCta heading="Want this applied to your own chart?" />

      {related.length > 0 && (
        <section>
          <h2 style={S.h2}>More lessons</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1.5rem" }}>
            {related.map((r) => (
              <VideoCard key={r.slug} v={r} />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
