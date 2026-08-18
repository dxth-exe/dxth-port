/* ==========================================================================
   HOT.INX — BOOKING CONFIGURATION & CONTENT
   --------------------------------------------------------------------------
   Shared booking configuration and editorial content for the Bookings
   department. Per-artist booking capability lives ON the entity
   (content/entities.js — booking data belongs to the artist entity);
   this file holds everything shared:

     locations       — studio location registry (referenced by id from
                       entity booking config; never duplicated per artist)
     states          — the request lifecycle: canonical states + the
                       allowed-transition map enforced by
                       js/booking-state.js
     policies        — cancellation/rescheduling DIRECTION, explicitly
                       marked IN DEVELOPMENT. Configurable content, not
                       final policy. No unapproved percentages presented
                       as official.
     clientLimits    — documented/configurable rules (e.g. monthly
                       request limit). NOT security enforcement; a real
                       account system enforces this later.
     copy            — editorial content for the Bookings/About page.
   ========================================================================== */

window.HIX_BOOKING = {

  /* ---- Studio locations (registry — artists reference by id) -------- */
  locations: {
    "lagos-studio": {
      id: "lagos-studio",
      name: "HOT.INX Studio — Lagos",
      meta: "06.524°N, 03.379°E — LAGOS, NG",
    },
  },

  /* ---- Opening hours — SINGLE canonical source (identity pass, item 8/9).
     Feeds: the homepage DXTR profile card (compact), the homepage
     Contact section (full), and future booking-availability messaging.
     Informational only — does not imply guaranteed appointment
     availability; the review/acceptance requirement is unchanged. */
  hours: {
    studioLine: "Lagos / studio by appointment",
    coordinates: "06.5244°N, 03.3792°E",
    rows: [
      { days: "Tue — Fri", time: "12:00 — 20:00" },
      { days: "Sat", time: "11:00 — 18:00" },
      { days: "Sun — Mon", time: "Closed / by arrangement" },
    ],
    compact: "STUDIO HOURS — TUE–FRI 12–20, SAT 11–18",
  },

  /* ---- Request lifecycle -------------------------------------------- */
  states: {
    SUBMITTED: "Submitted",
    UNDER_REVIEW: "Under review",
    NEEDS_INFORMATION: "Needs information",
    ACCEPTED: "Accepted",
    DECLINED: "Declined",
    AWAITING_DEPOSIT: "Awaiting deposit",
    CONFIRMED: "Confirmed",
    APPOINTMENT_PROPOSED: "Appointment proposed",
    APPOINTMENT_CONFIRMED: "Appointment confirmed",
    EXPIRED: "Expired",
    CANCELLED: "Cancelled",
  },

  /* Allowed transitions — enforced by the store. CANCELLED is reachable
     from any non-terminal state. */
  transitions: {
    SUBMITTED: ["UNDER_REVIEW"],
    UNDER_REVIEW: ["NEEDS_INFORMATION", "ACCEPTED", "DECLINED"],
    NEEDS_INFORMATION: ["UNDER_REVIEW"],
    ACCEPTED: ["AWAITING_DEPOSIT"],
    AWAITING_DEPOSIT: ["CONFIRMED", "EXPIRED"],
    CONFIRMED: ["APPOINTMENT_PROPOSED"],
    APPOINTMENT_PROPOSED: ["APPOINTMENT_CONFIRMED", "CONFIRMED"],
    APPOINTMENT_CONFIRMED: [],
    DECLINED: [],
    EXPIRED: [],
    CANCELLED: [],
  },

  /* States in which a request OCCUPIES one of the artist's active slots.
     Declined/expired/cancelled requests release capacity. */
  occupyingStates: ["ACCEPTED", "AWAITING_DEPOSIT", "CONFIRMED", "APPOINTMENT_PROPOSED", "APPOINTMENT_CONFIRMED"],

  /* ---- Policy direction — IN DEVELOPMENT, not final ------------------ */
  policies: {
    status: "IN DEVELOPMENT",
    note: "Policy direction only — final cancellation and refund terms are not yet set and nothing here is presented as official HOT.INX policy.",
    cancellation: [
      "Once custom graphic or concept work has actually commenced on a project, the associated payment is non-refundable — including if the commission is later cancelled.",
      "This does not apply to a consultation or an initial discussion alone; the trigger is real development having begun.",
      "Earlier in the process, before development has started, cancellation remains case-dependent, at the studio's discretion.",
    ],
    rescheduling: [
      "Rescheduling is best requested 48+ hours ahead.",
      "Late rescheduling may release the slot or carry an additional charge.",
    ],
    artistCancellation: "If the artist cancels, the refund policy applies. The final terms are intentionally not locked yet.",
  },

  /* ---- Documented client rules (not enforced by auth yet) ------------ */
  clientLimits: {
    maxRequestsPerMonth: 3,
    note: "Documented rule — enforced properly once client accounts exist. No account is required to submit.",
  },

  /* ---- Editorial content for the Bookings page ----------------------- */
  copy: {
    kicker: "06 / BOOKINGS",
    statement: "A dedicated group of artists trying to make the best art experiences we can.",
    strap: "Booking at HOT.INX is a request, not a checkout. You bring the idea; the artist reviews it, and the work begins from agreement.",
    howItWorks: [
      { num: "01", title: "Request", text: "Describe the project, attach references. No account, no payment." },
      { num: "02", title: "Artist review", text: "The artist reads the request — accepts it, declines it, or asks for more information. Response target: within 24 hours." },
      { num: "03", title: "Agreement", text: "On acceptance the artist sets the price. A deposit inside 24–48 hours confirms the commission; then a time is proposed." },
    ],
    consultation: {
      title: "Consultation",
      tag: "FREE",
      lines: [
        "A free conversation to find out whether the idea is workable.",
        "The artist can tell you if the concept works, flag obvious problems, and suggest broad direction.",
        "It is limited feedback — not free design development. Developing the concept further leads naturally into a commission.",
        "Primarily online. In-person / walk-in can be arranged if the artist agrees.",
      ],
    },
    commission: {
      title: "Commission",
      tag: "ARTIST-REVIEWED",
      lines: [
        "The project pathway. Submit the brief — no payment before the artist has reviewed it.",
        "The artist accepts, declines, or asks for clarification. Price is determined by the artist for this project; there is no universal rate.",
        "On acceptance, a deposit inside 24–48 hours holds the slot. Unpaid accepted slots expire and are released.",
      ],
    },
    locationsIntro: "Work happens at the studio, or — where an artist offers it — as home service inside their service area. Each artist accepts their own locations.",
    trust: [
      { k: "The work", v: "Everything is catalogued as it is made. The archive is the portfolio." },
      { k: "The process", v: "Requests are read by the artist, not a queue. Nothing is confirmed until both sides agree." },
      { k: "The space", v: "One studio, Lagos. Clean, deliberate, by appointment." },
      { k: "Aftercare", v: "Aftercare and numbing options can be confirmed by the studio; the HOT.INX store remains the place for product pricing." },
    ],
    newsletter: {
      title: "Keep in the record",
      lines: ["Studio updates", "New work", "Publications", "Consultation openings"],
      note: "Optional. Separate from booking — no account is ever required to submit a request.",
    },
    finalCta: "Begin a request",
  },
};

/* ---- Pure helpers --------------------------------------------------- */

window.getBookableEntities = function getBookableEntities() {
  return (window.getAllEntities ? window.getAllEntities() : []).filter(e => !!e.booking);
};

window.getBookingLocation = function getBookingLocation(id) {
  return (window.HIX_BOOKING.locations || {})[id] || null;
};

/* Studio locations a given artist accepts — location availability
   belongs to the artist configuration, never one universal rule. */
window.getArtistStudioLocations = function getArtistStudioLocations(entity) {
  if (!entity || !entity.booking) return [];
  return (entity.booking.locations.studio.accepted || [])
    .map(window.getBookingLocation)
    .filter(Boolean);
};
