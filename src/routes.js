// Every page of the site. The pre-render step turns each into its own HTML file
// with its own title, description, canonical URL and structured data.
import { SERVICE_PAGES } from "./content/services.js";
import { VIDEO_PAGES } from "./content/videos.js";

export const SITE = "https://dmastrology.com";
const PERSON_ID = `${SITE}/#person`;

const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE + path,
  })),
});

export const ROUTES = [
  {
    path: "/",
    page: "home",
    title: "Dr. Dharmesh M. Mehta | Vedic Astrologer – Kundli, Vastu & Numerology Consultation",
    description:
      "Consult Dr. Dharmesh M. Mehta, Vedic astrologer with over three decades of experience. Kundli reading, career and marriage guidance, Vastu, numerology and gemstone advice – online, on call, by email or in person.",
    priority: "1.0",
  },
  {
    path: "/about",
    page: "about",
    title: "About Dr. Dharmesh M. Mehta – Vedic Astrologer & Vastu Consultant | DM Astrology",
    description:
      "Dr. Dharmesh M. Mehta (Jyotishacharya) has over three decades of experience in Vedic astrology, Vastu, Feng Shui, numerology and gems & colour therapy.",
    schema: [{ "@type": "AboutPage", url: `${SITE}/about`, mainEntity: { "@id": PERSON_ID } }, crumbs([["Home", "/"], ["About", "/about"]])],
    priority: "0.8",
  },
  ...SERVICE_PAGES.map((s) => ({
    path: `/services/${s.slug}`,
    page: "service",
    slug: s.slug,
    title: s.metaTitle,
    description: s.metaDescription,
    schema: [
      {
        "@type": "Service",
        name: s.title,
        serviceType: s.title,
        description: s.metaDescription,
        url: `${SITE}/services/${s.slug}`,
        provider: { "@id": PERSON_ID },
        areaServed: "Worldwide",
      },
      crumbs([["Home", "/"], ["Services", "/#services"], [s.title, `/services/${s.slug}`]]),
    ],
    priority: "0.8",
  })),
  {
    path: "/videos",
    page: "videos",
    title: "Vedic Astrology Videos by Dr. Dharmesh M. Mehta | DM Astrology",
    description:
      "Dr. Dharmesh M. Mehta's most recent and most-watched Vedic astrology lessons with written summaries: 2027 horoscope, 2027 world predictions, Jupiter retrograde, miracle degrees, life purpose and Saturn.",
    schema: [crumbs([["Home", "/"], ["Videos", "/videos"]])],
    priority: "0.7",
  },
  ...VIDEO_PAGES.map((v) => ({
    path: `/videos/${v.slug}`,
    page: "video",
    slug: v.slug,
    title: v.metaTitle,
    description: v.metaDescription,
    schema: [
      {
        "@type": "VideoObject",
        name: v.videoTitle,
        description: v.metaDescription,
        thumbnailUrl: [`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`],
        uploadDate: v.uploadDate,
        duration: v.durationISO,
        embedUrl: `https://www.youtube.com/embed/${v.youtubeId}`,
        contentUrl: `https://www.youtube.com/watch?v=${v.youtubeId}`,
        inLanguage: v.language === "Hindi" ? "hi" : "en",
        author: { "@id": PERSON_ID },
      },
      crumbs([["Home", "/"], ["Videos", "/videos"], [v.title, `/videos/${v.slug}`]]),
    ],
    priority: "0.7",
  })),
];

export function normalizePath(p) {
  if (!p) return "/";
  const clean = p.split(/[?#]/)[0].replace(/\/index\.html$/, "").replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

export function findRoute(path) {
  return ROUTES.find((r) => r.path === normalizePath(path)) || null;
}
