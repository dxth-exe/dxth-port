/* ==========================================================================
   HOT.INX — STUDIO ENTITY REGISTRY (Phase A)
   --------------------------------------------------------------------------
   Structured data for the Studio subsystem. Presentation code
   (js/studio.js) reads through the helpers at the bottom and never
   hard-codes entity content.

   PHASE A SCOPE: five test entities per the handoff — DXTR, Artist 01,
   Artist 02, Studio 01, Studio 02. Names/bios/images are placeholders
   and can be replaced without touching a component.

   BRIDGE TO THE ARCHIVE (Phase B prep):
   `artistId` references an id in content/artists.js, which is what work
   entries in content/archive.js attribute against. Selected works for a
   profile are therefore already queryable via getEntityWorks() below —
   no archive work records are duplicated here.

   BOOKING CONFIGURATION (Bookings pass):
   BOOKING DATA BELONGS TO THE ARTIST ENTITY — the same entity powers
   Studio, Bookings, archive relationships and future Phase B profiles.
   `booking: null` marks an entity that is not yet accepting requests
   (placeholder entities keep their placeholder status honestly; no
   invented specialties, credentials or availability).

   booking: {
     consultation: { available, activeSlots, free, responseTargetHours,
                     mode, inPersonNote }
     commission:   { available, activeSlots, deposit ("artist-determined"),
                     paymentWindowHours: [min, max] }
     sameDay:      { available, serviceTypes, label } | null
                   — an availability FLAG the artist controls, never a
                     client-guaranteed appointment
     locations:    { studio: { accepted: [locationId] },
                     home: { available, serviceArea } }
   }
   Capacity is data-driven: the UI never hard-codes slot numbers — it
   reads activeSlots minus occupying requests (js/booking-state.js).

   ENTITY SHAPE
   {
     id:          string   — unique, URL-safe (future profile slugs)
     num:         string   — registry number, display only
     name:        string   — display name
     kind:        "founder" | "artist" | "studio"
     role:        string   — one-line role
     disciplines: string[] — practice areas
     location:    string
     activeSince: number
     affiliation: string
     status:      string
     artistId:    string|null — bridge to HIX_ARTISTS / work.artistId
     practice:    string   — 1–3 sentence practice statement
     image:       { src, alt }
   }
   ========================================================================== */

window.HIX_ENTITIES = [
  {
    id: "dxtr",
    num: "01",
    /* Formal artist/profile identity — DXTR DXTH. (The persistent
       nav/home control is labelled DR DXTH; that label lives in
       js/nav.js and must never replace this profile name.) */
    name: "DXTR DXTH",
    kind: "founder",
    role: "Designer / Director / Tattoo Artist",
    disciplines: ["Tattoo", "Objects", "Print", "Experimental", "Direction"],
    location: "Lagos, NG",
    activeSince: 2025,
    affiliation: "HOT.INX",
    status: "Active",
    artistId: "founder",
    practice: "Creating with ink as an architect of permanence — developing tattoo, image, object and visual language through a practice built around mark, material and memory.",
    image: { src: "assets/studio/entity-dxtr.jpg", alt: "Placeholder sigil study — DXTR registry entry" },
    booking: {
      consultation: {
        available: true,
        activeSlots: 3,
        free: true,
        responseTargetHours: 24,
        mode: "Primarily online",
        inPersonNote: "In-person / walk-in consultation can be arranged if the artist agrees.",
      },
      commission: {
        available: true,
        activeSlots: 1,
        deposit: "artist-determined",   // no universal public price
        paymentWindowHours: [24, 48],    // accepted → deposit window
      },
      sameDay: {
        available: true,                 // artist-controlled flag
        serviceTypes: ["commission"],
        label: "Same-day opening",
      },
      locations: {
        studio: { accepted: ["lagos-studio"] },
        home: { available: true, serviceArea: "Lagos metropolitan area" },
      },
    },
  },
  {
    id: "artist-01",
    num: "02",
    name: "Artist 01",
    kind: "artist",
    role: "Tattoo Artist",
    disciplines: ["Tattoo"],
    location: "Lagos, NG",
    activeSince: 2025,
    affiliation: "HOT.INX",
    status: "Active",
    artistId: "resident-01",
    practice: "Placeholder resident-artist entry. Blackwork and fine-line practice attributed against the existing archive for multi-artist testing.",
    image: { src: "assets/studio/entity-artist-01.jpg", alt: "Placeholder sigil study — Artist 01 registry entry" },
    booking: null, // not yet accepting requests — real identity/config pending
  },
  {
    id: "artist-02",
    num: "03",
    name: "Artist 02",
    kind: "artist",
    role: "Illustrator",
    disciplines: ["Illustration", "Print"],
    location: "—",
    activeSince: 2026,
    affiliation: "HOT.INX",
    status: "Invited",
    artistId: null,
    practice: "Placeholder invited-artist entry. Illustration and print practice; no archive attributions yet.",
    image: { src: "assets/studio/entity-artist-02.jpg", alt: "Placeholder sigil study — Artist 02 registry entry" },
    booking: null, // not yet accepting requests — real identity/config pending
  },
  {
    id: "studio-01",
    num: "04",
    name: "Studio 01",
    kind: "studio",
    role: "Collaborative Studio",
    disciplines: ["Craft", "Objects"],
    location: "—",
    activeSince: 2026,
    affiliation: "Network",
    status: "Partnered",
    artistId: null,
    practice: "Placeholder partnered-studio entry. A collaborative workshop within the HOT.INX network.",
    image: { src: "assets/studio/entity-studio-01.jpg", alt: "Placeholder plan study — Studio 01 registry entry" },
    booking: null, // not yet accepting requests — real identity/config pending
  },
  {
    id: "studio-02",
    num: "05",
    name: "Studio 02",
    kind: "studio",
    role: "Creative Lab",
    disciplines: ["Experimental", "Media"],
    location: "—",
    activeSince: 2026,
    affiliation: "Network",
    status: "Partnered",
    artistId: null,
    practice: "Placeholder partnered-lab entry. Experimental material and media research adjacent to the archive.",
    image: { src: "assets/studio/entity-studio-02.jpg", alt: "Placeholder orbit study — Studio 02 registry entry" },
    booking: null, // not yet accepting requests — real identity/config pending
  },
];

/* ---- Pure helpers — no DOM, no presentation ---- */

window.getAllEntities = function getAllEntities() {
  return window.HIX_ENTITIES || [];
};

window.getEntity = function getEntity(id) {
  return window.getAllEntities().find(e => e.id === id) || null;
};

/* Selected works for an entity, through the EXISTING archive model.
   Used lightly in Phase A (work count in metadata); Phase B profiles
   read the same call for full selected-works grids. */
window.getEntityWorks = function getEntityWorks(id) {
  const entity = window.getEntity(id);
  if (!entity || !entity.artistId || !window.getAllWork) return [];
  return window.getAllWork().filter(w => w.artistId === entity.artistId);
};
