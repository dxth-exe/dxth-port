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
    { label: "Work", href: "#archive" },
    { label: "Studio", href: "#" },
    { label: "Booking", href: "#" },
    { label: "Hot.Press", href: "#press" },
    { label: "Contact", href: "#" },
  ],

  index: [
    {
      id: "tattoo", num: "01", title: "Tattoo", meta: "Custom blackwork & fine-line",
      artwork: "https://picsum.photos/seed/hotinx-proto-hero/2000/860",
      tag: "SABLE LINE — 2025 — BLACKWORK",
    },
    {
      id: "craft", num: "02", title: "Craft", meta: "Leather, hand-built in studio",
      artwork: "https://picsum.photos/seed/hotinx-proto-craft/2000/860",
      tag: "VESSEL NO. 04 — 2025 — LEATHER",
    },
    {
      id: "prints", num: "03", title: "Prints", meta: "Small-run archival editions",
      artwork: "https://picsum.photos/seed/hotinx-proto-prints/2000/860",
      tag: "ARCHIVAL PRINT 002 — 2024 — RISOGRAPH",
    },
    {
      id: "experimental", num: "04", title: "Experimental", meta: "Uncatalogued material studies",
      artwork: "https://picsum.photos/seed/hotinx-proto-exp/2000/860",
      tag: "CORROSION STUDY — 2025 — ETCHED STEEL",
    },
  ],

  /* First index entry's artwork/tag is the hero's resting state. */
  heroArtwork: {
    id: "tattoo",
    src: "https://picsum.photos/seed/hotinx-proto-hero/2000/860",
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
    pages: 4,
  },

  archive: {
    label: "02 / ARCHIVE",
    title: "Permanent Marks",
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
