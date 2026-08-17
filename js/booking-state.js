/* ==========================================================================
   HOT.INX — BOOKING STATE (request lifecycle + MOCK persistence)
   --------------------------------------------------------------------------
   The request state machine and the store behind the Bookings UI.

   ███ MOCK LAYER — READ THIS ███
   Persistence is sessionStorage on THIS device/session only. Nothing is
   sent anywhere; nothing is securely stored; nothing persists across
   devices, and the UI says so. Every seam a real backend will replace
   is collected in HIX_BOOKING_BACKEND below — swap those functions and
   the rest of the frontend stands unchanged.

   BACKEND BOUNDARIES (future services connect here, none implemented):
     HIX_BOOKING_BACKEND.persistRequest    → DATABASE
     HIX_BOOKING_BACKEND.uploadReferences  → FILE STORAGE
     HIX_BOOKING_BACKEND.notifyArtist      → EMAIL / ARTIST NOTIFICATIONS
     HIX_BOOKING_BACKEND.createPayment     → SELAR (NOT integrated; no
                                             endpoints invented — inspect
                                             the official API docs when
                                             integration work begins)
     HIX_BOOKING_BACKEND.proposeCalendar   → CALENDAR (manual proposals
                                             for now, by design)
     HIX_BOOKING_BACKEND.identifyClient    → AUTH (no accounts required;
                                             monthly request limits become
                                             enforceable here later)

   ARTIST-SIDE TRANSITIONS (accept / decline / needs-info / set price /
   propose time) exist here as store functions so the lifecycle is real
   and testable — there is deliberately NO artist dashboard UI yet.
   CLIENT-SIDE transitions (provide info, accept proposed time, request
   another time) are called from the status view in js/bookings.js.

   REQUEST SHAPE
   {
     id, projectId,            — HX-REQ-#### / HX-PRJ-####; consultation
                                 → commission continuity keeps projectId
     artistId, type,           — type: "consultation" | "commission"
     sameDay: bool,
     client: { name, email, contact },
     project: { description, placement, size, colour, existingWork,
                notes, references: [{name, size, type}] },  // metadata
                                 only — files stage through the upload
                                 adapter, never base64 into state
     location: { kind: "studio"|"home", locationId?, address? },
     extras: { aftercareInterest, numbingInterest },
     state, price,             — price set by artist on acceptance
     paymentWindowHours, history: [{state, at, note?}],
   }
   ========================================================================== */

(function () {
  const CFG = window.HIX_BOOKING;
  if (!CFG) return;

  const KEY = "hix-booking-mock"; // MOCK: session-scoped, this device only

  /* ---- backend adapter boundary (all MOCK) --------------------------- */
  const HIX_BOOKING_BACKEND = {
    mock: true,
    persistRequest(request) { /* MOCK: sessionStorage below */ return request; },
    uploadReferences(fileList) {
      // MOCK adapter: stage metadata only. Real storage replaces this.
      return Array.from(fileList || []).map(f => ({ name: f.name, size: f.size, type: f.type }));
    },
    notifyArtist() { /* MOCK: no-op — email/notification service later */ },
    createPayment() {
      // SELAR integration deliberately NOT implemented in Phase A.
      return { status: "PAYMENT_PENDING_INTEGRATION" };
    },
    proposeCalendar() { /* manual artist proposals by design in Phase A */ },
    identifyClient() { return null; /* no accounts — by design */ },
  };
  window.HIX_BOOKING_BACKEND = HIX_BOOKING_BACKEND;

  /* ---- mock persistence ---------------------------------------------- */
  function load() {
    try { return JSON.parse(sessionStorage.getItem(KEY)) || { requests: [] }; }
    catch { return { requests: [] }; }
  }
  function save(db) {
    try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch { /* mock */ }
  }

  const uid = (p) => `${p}-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.random().toString(36).toUpperCase().slice(2, 5)}`;

  /* ---- state machine -------------------------------------------------- */
  function canTransition(from, to) {
    if (to === "CANCELLED") return !["DECLINED", "EXPIRED", "CANCELLED", "APPOINTMENT_CONFIRMED"].includes(from);
    return (CFG.transitions[from] || []).includes(to);
  }

  function transition(id, to, extra) {
    const db = load();
    const req = db.requests.find(r => r.id === id);
    if (!req) return { ok: false, error: "not-found" };
    if (!canTransition(req.state, to)) return { ok: false, error: `illegal: ${req.state} → ${to}` };
    req.state = to;
    if (extra && typeof extra === "object") Object.assign(req, extra);
    req.history.push({ state: to, at: Date.now(), note: extra && extra.note });
    save(db);
    return { ok: true, request: req };
  }

  /* ---- capacity — data-driven, never hard-coded in UI ----------------- */
  function slotsAvailable(entity, type) {
    if (!entity || !entity.booking || !entity.booking[type]) return 0;
    const total = entity.booking[type].activeSlots || 0;
    const used = load().requests.filter(r =>
      r.artistId === entity.id && r.type === type && CFG.occupyingStates.includes(r.state)
    ).length;
    return Math.max(0, total - used);
  }

  /* ---- store API ------------------------------------------------------- */
  const store = {
    /* client submits — no account, no payment (by design) */
    submit(draft) {
      const db = load();
      const req = {
        id: uid("HX-REQ"),
        projectId: draft.projectId || uid("HX-PRJ"),
        artistId: draft.artistId,
        type: draft.type,
        sameDay: !!draft.sameDay,
        client: draft.client,
        project: draft.project,
        location: draft.location,
        extras: draft.extras,
        state: "SUBMITTED",
        price: null,
        paymentWindowHours: null,
        continuedFrom: draft.continuedFrom || null,
        history: [{ state: "SUBMITTED", at: Date.now() }],
      };
      db.requests.push(req);
      save(db);
      HIX_BOOKING_BACKEND.persistRequest(req);
      HIX_BOOKING_BACKEND.notifyArtist(req);
      // submissions move straight into review
      transition(req.id, "UNDER_REVIEW");
      return this.get(req.id);
    },

    get(id) { return load().requests.find(r => r.id === id) || null; },
    list() { return load().requests.slice(); },
    slotsAvailable,

    /* ---- client-side lifecycle actions (status view) ---- */
    provideInformation(id, note) {
      const req = this.get(id);
      if (!req || req.state !== "NEEDS_INFORMATION") return { ok: false };
      if (note) req.project.notes = (req.project.notes ? req.project.notes + "\n" : "") + note;
      const db = load();
      const target = db.requests.find(r => r.id === id);
      target.project = req.project;
      save(db);
      return transition(id, "UNDER_REVIEW", { note: "Client provided information" });
    },
    acceptAppointment(id) { return transition(id, "APPOINTMENT_CONFIRMED"); },
    requestAnotherTime(id) { return transition(id, "CONFIRMED", { proposedTime: null, note: "Client requested another time" }); },
    cancel(id) { return transition(id, "CANCELLED"); },

    /* Consultation → commission continuity: same project, context kept. */
    continueAsCommission(id) {
      const src = this.get(id);
      if (!src || src.type !== "consultation") return null;
      return {
        projectId: src.projectId,
        continuedFrom: src.id,
        artistId: src.artistId,
        type: "commission",
        client: src.client,
        project: JSON.parse(JSON.stringify(src.project)),
        location: src.location,
        extras: src.extras,
      };
    },

    /* ---- artist-side lifecycle (store-level; NO dashboard UI yet) ---- */
    artist: {
      needsInformation(id, note) { return transition(id, "NEEDS_INFORMATION", { note }); },
      decline(id, note) { return transition(id, "DECLINED", { note }); },
      accept(id) { return transition(id, "ACCEPTED"); },
      /* price is artist-determined per project; accepting → deposit
         window (24–48h from artist config) */
      setPriceAndRequestDeposit(id, price) {
        const req = store.get(id);
        if (!req) return { ok: false };
        const entity = window.getEntity(req.artistId);
        const win = entity && entity.booking && entity.booking.commission
          ? entity.booking.commission.paymentWindowHours : [24, 48];
        return transition(id, "AWAITING_DEPOSIT", { price, paymentWindowHours: win });
      },
      /* deposit confirmation arrives from the payment layer (Selar,
         later). No UI pretends a payment happened. */
      confirmDepositPaid(id) { return transition(id, "CONFIRMED", { note: "Deposit confirmed (payment layer)" }); },
      expireUnpaid(id) { return transition(id, "EXPIRED", { note: "Deposit window elapsed — slot released" }); },
      proposeAppointment(id, timeLabel) { return transition(id, "APPOINTMENT_PROPOSED", { proposedTime: timeLabel }); },
    },
  };

  window.HIX_BOOKING_STORE = store;
})();
