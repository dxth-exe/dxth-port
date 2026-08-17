/* ==========================================================================
   HOT.INX — EDITORIAL RECORDS (HOT.PRESS / RESIDUAL ECHO)
   --------------------------------------------------------------------------
   One editorial content model for the broader archival/publication
   system. Two record TYPES share this shape rather than living in
   separate architectures (refinement pass, item 9):

     type: "written"  → HOT.PRESS       (essays, articles, interviews,
                                          issue texts, annotations)
     type: "visual"   → RESIDUAL ECHO   (photography, video, studio and
                                          process documentation, visual
                                          field notes) — FUTURE; no visual
                                          records exist yet and no
                                          Residual Echo interface is
                                          built in this pass.

   A future issue can therefore contain written records, visual records,
   associated artworks, archive records, and a 3D presentation without
   restructuring — only by adding entries.

   RELATIONSHIPS (all by reference, nothing duplicated):
     associatedWork    — slug of ONE archive work the piece visually
                         fronts (item 6). Resolved via getWorkBySlug().
     work.metadata.pressRef — reverse link: archive records referencing
                         this piece (REFERENCED RECORDS, unchanged).
     presentation3d    — future 3D-issue destination (item 7). status
                         "upcoming" renders as an inactive editorial
                         control; when the interactive magazine exists,
                         set status "live" + href. Do not fake it.

   EDITORIAL RECORD SHAPE
   {
     slug:        string   — URL-safe id, matches work.metadata.pressRef
     type:        "written" | "visual"
     issue:       string   — display issue number
     kicker:      string   — mono eyebrow line
     title:       string   — gothic display title
     standfirst:  string   — one-sentence editorial standfirst
     blocks:      Block[]  — the article's MAIN column, composed of
                             configurable blocks (see BLOCK TYPES below).
                             Articles differ by composing different
                             blocks — never by new page structures.
     body:        string[] — legacy paragraphs; used only when an entry
                             has no blocks (kept for robustness)
     associatedWork:  string|null — archive work slug
     presentation3d:  { status: "upcoming"|"live", href: string|null }
     meta: { published, edition, words }
   }

   BLOCK TYPES (rendered by the registry in js/press.js — the article
   template never changes; articles compose these):
     { type: "intro",           text }                    — dek/lead-in
     { type: "body",            paragraphs: [] }
     { type: "subheading",      text }
     { type: "pullquote",       text, source? }
     { type: "image",           src, alt, caption? }      — visual record
     { type: "imageSequence",   images: [{src,alt,caption?}] }
     { type: "artworkCarousel", label?, works: [slug] }   — horizontal,
                                 swipeable; resolves through the archive
                                 model, links to record pages
     { type: "externalLink",    label, href }
     { type: "closing",         text }
   Written (HOT.PRESS) and future visual (RESIDUAL ECHO) records share
   this identical block system — a visual record is simply an entry
   whose blocks lean on image/imageSequence.
   ========================================================================== */

window.HIX_PRESS = {
  /* The editorial piece the Studio hero statement belongs to —
     association lives in content, not in presentation code. */
  studioHeroIssue: "permanent-marks",

  issues: [
    {
      slug: "permanent-marks",
      type: "written",
      issue: "01",
      kicker: "HOT.PRESS / ISSUE 01",
      title: "Permanent Marks",
      standfirst: "Exploring the intersection of body, ink, and identity — a record of the marks that remain.",
      blocks: [
        { type: "body", paragraphs: [
          "Placeholder editorial copy. This issue examines permanence as a working method rather than an outcome: what it means to make a mark that cannot be revised, and how that constraint disciplines everything that happens before the needle, the awl, or the plate touches the surface.",
          "The pieces referenced below were catalogued as they were made. Each record carries its own accession number, coordinates, and session notes — the archive does not distinguish between the ceremonial and the routine, only between what was kept and what was not.",
        ]},
        /* In-article referenced artwork (item 6) — viewable without
           leaving the article; each card links to its record. Slugs are
           a content decision; resolved through the archive model. */
        { type: "artworkCarousel", label: "REFERENCED ARTWORK", works: ["sable-line", "coldwater", "corrosion-study"] },
        { type: "body", paragraphs: [
          "The full editorial text will replace this placeholder when Issue 01 is written. The structure — header, blocks, referenced records, related issue — is final and content-replaceable without touching the interface.",
        ]},
      ],
      associatedWork: "sable-line",
      presentation3d: { status: "upcoming", href: null },
      meta: {
        published: "2026 — IN DEVELOPMENT",
        edition: "FOUNDING EDITION",
        words: "—",
      },
    },
  ],
};

/* ---- Pure helpers — no DOM, no presentation ---- */

window.getIssueBySlug = function getIssueBySlug(slug) {
  const data = window.HIX_PRESS;
  if (!data) return null;
  return data.issues.find(i => i.slug === slug) || null;
};

/* Editorial records by type — "written" (HOT.PRESS) today; "visual"
   (RESIDUAL ECHO) reads through the same call when it exists. */
window.getEditorialByType = function getEditorialByType(type) {
  const data = window.HIX_PRESS;
  if (!data) return [];
  return data.issues.filter(i => (i.type || "written") === type);
};

/* Archive records referencing this issue, through the existing model. */
window.getIssueRecords = function getIssueRecords(slug) {
  if (!window.getAllWork) return [];
  return window.getAllWork().filter(w => w.metadata.pressRef === slug);
};

/* The one artwork an editorial piece visually fronts (item 6). */
window.getIssueArtwork = function getIssueArtwork(issue) {
  if (!issue || !issue.associatedWork || !window.getWorkBySlug) return null;
  return window.getWorkBySlug(issue.associatedWork);
};
