/* ==========================================================================
   HOT.INX — PROTOTYPE CONTENT (mock/local data, separate from presentation)
   ========================================================================== */

window.HIX_CONTENT = {
  meta: {
    issue: "VOL. 01",
    issueNote: "ISSUE 000 — FOUNDING EDITION",
    coordinates: "06.524°N, 03.379°E",
    location: "LAGOS",
  },

  nav: [
    /* INDEX panel entries — hrefs page-absolute so the same nav
       component works from every page. Contact is canonical: the
       homepage Contact section (item 4). */
    { label: "Bookings", href: "index.html#dxtr-booking" },
    { label: "HOT.INX", href: "index.html#archive", filter: "" },
    { label: "Contact", href: "index.html#contact" },
  ],

  /* GLOBAL primary navigation (refinement pass 3, item 1) — rendered by
     nav.js as persistent UI on every page, upper-middle of the
     viewport. Visible on load; leaves calmly when scrolling beyond the
     opening viewport; returns after a meaningful upward scroll. NOT
     homepage content. HOT.PRESS is deliberately absent: it is an
     editorial pathway, not a primary destination. Bookings has no page
     yet — inert until briefed. */
  primaryNav: [
    { label: "Bookings", href: "index.html#dxtr-booking" },
    { label: "HOT.INX", href: "index.html#archive", filter: "" },
    { label: "Contact", href: "index.html#contact" },
  ],

  /* Footer navigation — HOT.PRESS intentionally removed as a primary
     footer destination; it remains reachable through the editorial
     pathways (press teaser, studio preview, INDEX). (Item 9.) */
  footerNav: [
    { label: "HOT.INX", href: "index.html#archive", filter: "" },
    { label: "Booking", href: "index.html#dxtr-booking" },
    { label: "Contact", href: "index.html#contact" },
  ],

  /* Canonical Contact section — lives ONCE, at the end of the Work/home
     page (item 4). Every CONTACT link on every page resolves here. */
  contact: {
    label: "04 / CONTACT",
    title: "Contact",
    email: "studio@hot-inx.example",
    /* Placeholder — inert until a real number is supplied. href stays
       null so nothing links to a fabricated contact. */
    whatsapp: { number: "+234 000 000 0000", href: null },
    note: "BY APPOINTMENT — SEE BOOKINGS",
  },

  index: [
    {
      id: "tattoo", num: "01", title: "Tattoo", meta: "Custom blackwork & fine-line",
      artwork: "assets/hero/hero-tattoo.jpg",
      tag: "SABLE LINE — 2025 — BLACKWORK",
    },
    {
      id: "craft", num: "02", title: "Craft", meta: "Leather, hand-built in studio",
      artwork: "assets/hero/hero-craft.jpg",
      tag: "VESSEL NO. 04 — 2025 — LEATHER",
    },
    {
      id: "prints", num: "03", title: "Prints", meta: "Small-run archival editions",
      artwork: "assets/hero/hero-prints.jpg",
      tag: "ARCHIVAL PRINT 002 — 2024 — RISOGRAPH",
    },
    {
      id: "experimental", num: "04", title: "Experimental", meta: "Uncatalogued material studies",
      artwork: "assets/hero/hero-experimental.jpg",
      tag: "CORROSION STUDY — 2025 — ETCHED STEEL",
    },
  ],

  /* First index entry's artwork/tag is the hero's resting state. */
  heroArtwork: {
    id: "tattoo",
    src: "assets/hero/hero-tattoo.jpg",
    tag: "SABLE LINE — 2025 — BLACKWORK",
  },

  footer: {
    line1: "HOT.INX — ISSUE 000 — FOUNDING EDITION",
    line2: "EST. 2023 — LAGOS",
    contactEmail: "studio@hot-inx.example",
    copyright: "© 2026 HOT.INX. All rights reserved.",
  },

  press: {
    kicker: "HOT.PRESS / ISSUE 01",
    title: "Permanent Marks",
    body: "Exploring the intersection of body, ink, and identity — a record of the marks that remain. In development.",
    cta: "Read Issue 01",
    /* real destination for the CTA — resolves to press.html (Phase A pass 2) */
    href: "press.html?slug=permanent-marks",
    pages: 4,
  },

  /* FEATURED HERO (correction pass, item 5) — the homepage hero is
     conceptually a "featured / current record" slot, not permanently
     tied to Studio. Today it features the Studio threshold image and
     the "Into the / Jet Black." statement; a future pass can swap this
     to a new artwork, a major work, or a HOT.PRESS release by editing
     ONLY this object — js/cover.js renders it into the existing,
     UNCHANGED hero markup/classes. No visual change from this pass. */
  heroFeatured: {
    image: { src: "assets/studio/studio-hero-threshold.jpg", alt: "" },
    lines: [
      { text: "Into the", gothic: false },
      { text: "Jet Black.", gothic: true },
    ],
    strap: "Ink as the architecture of permanence — tattoo, image, object and direction, catalogued as the work is made.",
  },

  archive: {
    label: "03 / ARCHIVE",
    title: "Studio",
    items: [
      {
        title: "Sable Line", discipline: "TATTOO", year: "2025", material: "Ink on skin",
        edition: "Unique", coordinates: "06.524°N",
        img: "https://picsum.photos/seed/hotinx-proto-1/900/1125"
      },
      {
        title: "Vessel No. 04", discipline: "CRAFT", year: "2025", material: "Veg-tan leather",
        edition: "1 of 6", coordinates: "BENCH 02",
        img: "https://picsum.photos/seed/hotinx-proto-2/900/1125"
      },
      {
        title: "Corrosion Study", discipline: "EXPERIMENTAL", year: "2025", material: "Etched steel",
        edition: "Unique", coordinates: "LAB — UNCAT.",
        img: "https://picsum.photos/seed/hotinx-proto-3/900/1125"
      },
      {
        title: "Coldwater", discipline: "TATTOO", year: "2024", material: "Ink on skin",
        edition: "Unique", coordinates: "06.524°N",
        img: "https://picsum.photos/seed/hotinx-proto-4/900/1125"
      },
      {
        title: "Archival Print 002", discipline: "PRINTS", year: "2024", material: "Risograph",
        edition: "Ed. of 50", coordinates: "RUN 002",
        img: "https://picsum.photos/seed/hotinx-proto-5/900/1125"
      },
      {
        title: "Belt — Type I", discipline: "CRAFT", year: "2024", material: "Bridle leather",
        edition: "Small batch", coordinates: "BENCH 01",
        img: "https://picsum.photos/seed/hotinx-proto-6/900/1125"
      },
    ]
  }
};
