// Picks today's morning notification and sends it to every subscriber via /api/notify.
// Runs from .github/workflows/daily-notification.yml. Weekday is worked out in India time (IST).
// Week A (even ISO week): the day's planet + Dr. Mehta's remedy for it.
// Week B (odd ISO week): a teaser for a lesson, a service or a consultation.
//   Usage: node scripts/daily-notification.mjs           -> sends today's message
//          node scripts/daily-notification.mjs --preview -> prints all 14 messages, sends nothing

const SITE = "https://dmastrology.com";
const YEARLY = `${SITE}/videos/2027-yearly-horoscope-all-12-signs`;

// Index 0 = Sunday. Remedies are the weekday remedies from Dr. Mehta's 2027 yearly video.
const MESSAGES = [
  [
    { title: "☀️ Good morning! It's Sun's day", body: "Offer water to the rising Sun today, the simple Sunday remedy for confidence and vitality. 🙏", url: YEARLY },
    { title: "☀️ Sunday plans? Plan your year too", body: "Your sign's best months in 2027, with a remedy for each sign. Read it in 2 minutes.", url: YEARLY },
  ],
  [
    { title: "🌙 Monday is Moon's day", body: "Worship Lord Shiva and chant Om Namah Shivaya for a calm, steady mind this week. 🕉️", url: YEARLY },
    { title: "🌙 Mind racing this Monday?", body: "Your Moon sign shapes how you feel. See what 2027 holds for yours.", url: YEARLY },
  ],
  [
    { title: "🔥 Tuesday = Mars power", body: "Recite the Hanuman Chalisa today for courage and to keep obstacles away. 🙏", url: YEARLY },
    { title: "🔥 Stuck at work? Mars has answers", body: "Career questions? Dr. Mehta reads your Kundli personally. Book an on-call consultation.", url: `${SITE}/services/vedic-astrology-kundli-reading` },
  ],
  [
    { title: "🐘 Wednesday wisdom", body: "Begin today's work with a prayer to Lord Ganesha. Mercury rewards clear words and clear plans.", url: YEARLY },
    { title: "🐘 Is your purpose written in your chart?", body: "Find it from your ascendant and Navamsha. Dr. Mehta's most-loved lesson.", url: `${SITE}/videos/ascendant-navamsha-life-purpose` },
  ],
  [
    { title: "🟡 Happy Guruvar!", body: "Thursday is Jupiter's day: worship Lord Vishnu, respect your teachers and share knowledge. 📿", url: `${SITE}/videos/jupiter-retrograde-leo-cancer-2027` },
    { title: "🟡 Jupiter is on the move in 2027", body: "Leo, Cancer, Leo again, then Virgo. What it means for your sign.", url: `${SITE}/videos/jupiter-retrograde-leo-cancer-2027` },
  ],
  [
    { title: "🌸 Shukravar blessings", body: "Worship Goddess Lakshmi today for harmony at home and in your finances. ✨", url: YEARLY },
    { title: "🌸 Marriage on your mind?", body: "Timing, compatibility, married life: get your chart read by Dr. Mehta.", url: `${SITE}/services/vedic-astrology-kundli-reading` },
  ],
  [
    { title: "🪔 Shanivar: Saturn's day", body: "Chant the Shani mantra and help someone in need. Saturn rewards discipline, not fear. 🙏", url: `${SITE}/videos/saturn-untold-vedic-astrology` },
    { title: "🪐 Sade Sati in 2027?", body: "Aries, Pisces and Aquarius Moon signs, this one's for you. See what to do.", url: YEARLY },
  ],
];

// India time (UTC+5:30) so the weekday matches the morning the message arrives.
function todayInIndia() {
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const weekday = ist.getUTCDay();
  // ISO week number
  const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const week = Math.ceil(((d - new Date(Date.UTC(d.getUTCFullYear(), 0, 1))) / 86400000 + 1) / 7);
  return { weekday, week };
}

if (process.argv.includes("--preview")) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  MESSAGES.forEach((pair, i) => pair.forEach((m, j) => console.log(`${days[i]} week ${j ? "B" : "A"} | ${m.title} | ${m.body}`)));
  process.exit(0);
}

const { weekday, week } = todayInIndia();
const msg = MESSAGES[weekday][week % 2];
console.log("Today's message:", msg);

const secret = process.env.NOTIFY_SECRET;
if (!secret) {
  console.log("NOTIFY_SECRET not set; not sending.");
  process.exit(0);
}
const res = await fetch(`${SITE}/api/notify`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
  body: JSON.stringify(msg),
});
console.log(res.status, await res.text());
if (!res.ok) process.exit(1);
