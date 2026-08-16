/* ==========================================================================
   HOT.INX — ARCHIVE DATA MODEL
   --------------------------------------------------------------------------
   This file defines the SHAPE of a work entry and a small set of pure
   query/normalize helpers. It contains no content itself — see
   content/artists.js and content/archive.js for the actual data.

   Nothing in this file touches the DOM or presentation. Any future page
   (homepage index, gallery, individual work pages, search/filtering,
   HOT.PRESS references, artist profiles) reads through these same
   helpers, so the data only has to be modeled once.

   WHY A SEPARATE FILE FROM content/data.js:
   content/data.js powers the frozen homepage (masthead, index rows, the
   HOT.PRESS teaser, footer) and is intentionally left untouched per the
   design freeze. This archive model is new and additive — nothing here
   changes what content/data.js does or how the homepage renders.

   ---------------------------------------------------------------------
   WORK ENTRY SHAPE
   ---------------------------------------------------------------------
   {
     slug:        string   — unique, URL-safe identifier, e.g. "sable-line"
     title:       string   — display title
     category:    string   — one of WORK_CATEGORIES below
     year:        number   — year the piece was made/completed
     medium:      string   — e.g. "Ink on skin", "Vegetable-tanned leather"
     description: string   — 1–3 sentence archival description
     artistId:    string   — references an id in content/artists.js
     status:      string   — one of WORK_STATUSES below
     images: [
       { src: string, alt: string, role: "cover" | "detail" }
     ]
     metadata: {
       accession:    string       — archival record number, e.g. "HX-2025-014"
       coordinates:  string       — studio coordinates or bench/lab reference
       edition:      string       — e.g. "Unique", "1 of 6", "Edition of 50"
       dimensions:   string|null  — physical size, where applicable
       sessionInfo:  string|null  — e.g. "4 sessions", optional
       pressRef:     string|null  — slug of a related HOT.PRESS article, if any
     }
   }

   ARTIST SHAPE (content/artists.js)
   {
     id:   string
     name: string
     role: string   — e.g. "Founder / Tattoo Artist"
     bio:  string    — 1–2 sentences
   }
   ========================================================================== */

window.HIX_ARCHIVE_CATEGORIES = [
  { id: "tattoo",       label: "Tattoo" },
  { id: "craft",        label: "Craft" },
  { id: "prints",       label: "Prints" },
  { id: "experimental", label: "Experimental" },
];

window.HIX_WORK_STATUSES = [
  "Archived",
  "In Studio",
  "Editioned",
  "Private Collection",
  "Documented",
];

/* Fills any missing optional fields with safe defaults so presentation
   code never has to null-check the whole object. Required fields
   (slug/title/category) are left as-is — a missing required field is a
   real content error and should stay visibly missing, not be papered
   over with a placeholder. */
window.normalizeWork = function normalizeWork(entry) {
  if (!entry) return null;
  return {
    slug: entry.slug,
    title: entry.title,
    category: entry.category,
    year: entry.year || null,
    medium: entry.medium || "",
    description: entry.description || "",
    artistId: entry.artistId || null,
    status: entry.status || "Archived",
    images: Array.isArray(entry.images) ? entry.images : [],
    metadata: Object.assign({
      accession: null,
      coordinates: null,
      edition: null,
      dimensions: null,
      sessionInfo: null,
      pressRef: null,
    }, entry.metadata || {}),
  };
};

/* ---- Query helpers — pure functions over window.HIX_ARCHIVE.items ---- */

window.getAllWork = function getAllWork() {
  const data = window.HIX_ARCHIVE;
  if (!data) return [];
  return data.items.map(window.normalizeWork);
};

window.getWorkBySlug = function getWorkBySlug(slug) {
  return window.getAllWork().find(w => w.slug === slug) || null;
};

window.getWorkByCategory = function getWorkByCategory(categoryId) {
  return window.getAllWork().filter(w => w.category === categoryId);
};

window.getCoverImage = function getCoverImage(work) {
  if (!work || !work.images.length) return null;
  return work.images.find(img => img.role === "cover") || work.images[0];
};

window.getDetailImages = function getDetailImages(work) {
  if (!work) return [];
  return work.images.filter(img => img.role === "detail");
};

/* ---- Artist helpers — pure functions over window.HIX_ARTISTS ---- */

window.getArtist = function getArtist(id) {
  const artists = window.HIX_ARTISTS || [];
  return artists.find(a => a.id === id) || null;
};
