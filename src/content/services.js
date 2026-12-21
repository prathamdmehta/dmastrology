// Service pages. Each one becomes its own URL: /services/<slug>
// Facts here come from Dr. Mehta's own site and YouTube profile. Please review wording before publishing.

export const SERVICE_PAGES = [
  {
    slug: "vedic-astrology-kundli-reading",
    nav: "Vedic Astrology",
    icon: "☉",
    title: "Vedic Astrology & Kundli Reading",
    metaTitle: "Kundli Reading & Vedic Astrology Consultation Online | Dr. Dharmesh M. Mehta",
    metaDescription:
      "Personal Kundli (birth chart) reading with Dr. Dharmesh M. Mehta: career, marriage, children, education and life purpose. Online, on-call, email and in-person consultations.",
    intro:
      "A Kundli is the map of the sky at the exact moment you were born. Dr. Dharmesh M. Mehta reads your birth chart using classical Vedic (Jyotish) techniques — the ascendant (Lagna), planetary placements, Navamsha and the Vimshottari Dasha periods — to give clear, practical guidance on the questions that matter to you.",
    sections: [
      {
        heading: "What a consultation can cover",
        list: [
          "Career and profession — direction, timing of change, business or job",
          "Marriage and relationships — timing, compatibility and married life",
          "Children and family matters",
          "Education and studies",
          "Life path, purpose of life and spiritual inclination",
          "Current and upcoming Dasha periods and planetary transits",
          "Remedies suited to your chart",
        ],
      },
      {
        heading: "How Dr. Mehta reads a chart",
        text:
          "Dr. Mehta starts from the ascendant and its lord, which he describes as the reason for taking birth, then looks at the Navamsha (D9) chart for the inner, personal side of life and at the running Dasha to judge timing. His approach is practical and motivating: the aim is to understand your strengths and the right time to act, not to create fear.",
      },
    ],
    faqs: [
      {
        q: "What details do I need to share?",
        a: "Your date of birth, exact time of birth and place of birth, plus the specific questions you want answered. The more accurate the birth time, the more precise the reading.",
      },
      {
        q: "Can I consult from outside India?",
        a: "Yes. Consultations are available worldwide by Zoom, Google Meet, Skype, phone or WhatsApp, and by email or a recorded voice reply.",
      },
      {
        q: "Will I receive remedies?",
        a: "Yes, remedies suited to your chart are included in the consultations where relevant.",
      },
    ],
    plans: ["Recorded Consultation", "On-Call", "Email Consulation", "In-Person Consultation"],
    relatedVideos: ["ascendant-navamsha-life-purpose", "miracle-degree-29-0-1"],
  },
  {
    slug: "vastu-consultation",
    nav: "Vastu Shastra",
    icon: "🧭",
    title: "Vastu Shastra Consultation",
    metaTitle: "Vastu Consultation for Home, Office & Industry | Dr. Dharmesh M. Mehta",
    metaDescription:
      "Vastu Shastra guidance from Dr. Dharmesh M. Mehta for residential, commercial, temple and industrial spaces. Site visits and remote guidance.",
    intro:
      "Vastu Shastra is the traditional Indian science of space and direction. Dr. Dharmesh M. Mehta advises on the layout and use of homes, offices, factories and temples so that the space supports the people who live and work in it.",
    sections: [
      {
        heading: "Types of Vastu guidance",
        list: [
          "Residential Vastu — flats, bungalows and new home purchases",
          "Commercial Vastu — shops, offices and showrooms",
          "Industrial Vastu — factories and warehouses",
          "Temple Vastu",
        ],
      },
      {
        heading: "Vastu together with your horoscope",
        text:
          "Because Dr. Mehta also practises Vedic astrology and Feng Shui, he can relate the directions and zones of a property to the planets in the owners' birth charts, giving advice that fits both the building and the people using it.",
      },
    ],
    faqs: [
      {
        q: "How are Vastu visits charged?",
        a: "Charges depend on the type, size and location of the property. Contact Dr. Mehta with the details to get a quote.",
      },
      {
        q: "What should I prepare?",
        a: "A floor plan or layout of the property with the north direction marked, and the birth details of the main occupants if you want astrology included.",
      },
    ],
    plans: ["Vastu Guidance"],
    relatedVideos: [],
  },
  {
    slug: "numerology",
    nav: "Numerology",
    icon: "✦",
    title: "Numerology Consultation",
    metaTitle: "Numerology Consultation – Name & Birth Date Numbers | Dr. Dharmesh M. Mehta",
    metaDescription:
      "Numerology guidance from Dr. Dharmesh M. Mehta based on your birth date and name, read alongside your Vedic birth chart.",
    intro:
      "Numerology studies the numbers in your date of birth and your name. Dr. Dharmesh M. Mehta uses it alongside Vedic astrology, so the numbers are read in the context of your full birth chart rather than on their own.",
    sections: [
      {
        heading: "What numerology can be used for",
        list: [
          "Understanding your birth number and destiny number",
          "Name and spelling considerations for a person or business",
          "Choosing favourable dates for important beginnings",
        ],
      },
    ],
    faqs: [
      {
        q: "Do I need my birth time for numerology?",
        a: "Numerology itself uses your date of birth and name. If you want it combined with a Kundli reading, share your birth time and place as well.",
      },
    ],
    plans: ["Email Consulation", "On-Call"],
    relatedVideos: [],
  },
  {
    slug: "gemstone-colour-therapy",
    nav: "Gems & Colour Therapy",
    icon: "◆",
    title: "Gemstone & Colour Therapy",
    metaTitle: "Gemstone Recommendation & Colour Therapy | Dr. Dharmesh M. Mehta",
    metaDescription:
      "Gemstone and colour guidance from Dr. Dharmesh M. Mehta, chosen from your Vedic birth chart rather than your sun sign alone.",
    intro:
      "In Vedic astrology, gemstones and colours are linked to the planets. Dr. Dharmesh M. Mehta recommends them only after studying your birth chart, so that the stone or colour relates to the right planet for you — not just to a sun sign.",
    sections: [
      {
        heading: "Part of a full chart reading",
        list: [
          "Which planet, if any, a gemstone should relate to in your chart",
          "Colours to favour in daily life",
          "Other remedies, including donation-based remedies, when a gemstone is not suitable",
        ],
      },
    ],
    faqs: [
      {
        q: "Should everyone wear a gemstone?",
        a: "No. Whether a gemstone suits you depends on your chart; sometimes other remedies are advised instead.",
      },
    ],
    plans: ["In-Person Consultation", "On-Call"],
    relatedVideos: ["saturn-untold-vedic-astrology"],
  },
];
