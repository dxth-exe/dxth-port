/* ==========================================================================
   HOT.INX — ARCHIVE DATA (small representative set)
   --------------------------------------------------------------------------
   Four entries — one per existing category — enough to exercise the data
   model without pretending to be a populated archive. Images are
   procedurally generated placeholders (see /assets/archive/), kept
   visually within the HOT.INX language (registration marks, linework,
   grain, technical grids) so hover/cursor/transition behavior can be
   evaluated honestly. Structured as { src, alt, role } so any entry's
   images can be swapped one-for-one with real photography later without
   touching a single component.
   ========================================================================== */

window.HIX_ARCHIVE = {
  items: [
    {
      slug: "sable-line",
      title: "Sable Line",
      category: "tattoo",
      year: 2025,
      medium: "Ink on skin",
      description: "A freehand blackwork back piece built across four sessions, developed from a custom stencil rather than a fixed flash reference. Linework was allowed to shift with the body's movement during tattooing rather than being locked to a single static pose.",
      artistId: "founder",
      status: "Archived",
      images: [
        { src: "assets/archive/tattoo-sable-line-cover.jpg", alt: "Placeholder study for Sable Line — linework composition", role: "cover" },
        { src: "assets/archive/tattoo-sable-line-detail.jpg", alt: "Placeholder detail study for Sable Line", role: "detail" },
      ],
      metadata: {
        accession: "HX-2025-014",
        coordinates: "06.524°N, 03.379°E",
        edition: "Unique",
        dimensions: "Back piece, approx. 38 × 46 cm",
        sessionInfo: "4 sessions",
        pressRef: "permanent-marks",
      },
    },
    {
      slug: "vessel-no-04",
      title: "Vessel No. 04",
      category: "craft",
      year: 2025,
      medium: "Vegetable-tanned leather, brass hardware",
      description: "Hand-cut and saddle-stitched, edge-burnished over three days. Brass fittings sourced separately and aged in-studio to match the tone of the leather before assembly.",
      artistId: "founder",
      status: "Editioned",
      images: [
        { src: "assets/archive/craft-vessel-04-cover.jpg", alt: "Placeholder study for Vessel No. 04 — form and hardware", role: "cover" },
      ],
      metadata: {
        accession: "HX-2025-021",
        coordinates: "STUDIO — BENCH 02",
        edition: "1 of 6",
        dimensions: "24 × 16 × 9 cm",
        sessionInfo: null,
        pressRef: null,
      },
    },
    {
      slug: "archival-print-002",
      title: "Archival Print 002",
      category: "prints",
      year: 2024,
      medium: "Risograph on cotton stock",
      description: "Second release in the studio's ongoing print series. Two-pass risograph run, black plus one accent channel, hand-numbered on completion.",
      artistId: "founder",
      status: "Editioned",
      images: [
        { src: "assets/archive/prints-archival-002-cover.jpg", alt: "Placeholder study for Archival Print 002 — halftone composition", role: "cover" },
      ],
      metadata: {
        accession: "HX-2024-009",
        coordinates: "PRINT RUN — 002",
        edition: "Edition of 50",
        dimensions: "42 × 59.4 cm",
        sessionInfo: null,
        pressRef: null,
      },
    },
    {
      slug: "coldwater",
      title: "Coldwater",
      category: "tattoo",
      year: 2024,
      medium: "Ink on skin",
      description: "Single-session fine-line forearm piece worked from a client-supplied photograph, reduced to its structural lines before stenciling. Documented immediately after healing rather than fresh.",
      artistId: "founder",
      status: "Archived",
      images: [
        { src: "assets/archive/tattoo-coldwater-cover.jpg", alt: "Placeholder study for Coldwater — fine-line composition", role: "cover" },
      ],
      metadata: {
        accession: "HX-2024-017",
        coordinates: "06.524°N, 03.379°E",
        edition: "Unique",
        dimensions: "Forearm, approx. 18 × 24 cm",
        sessionInfo: "1 session",
        pressRef: null,
      },
    },
    {
      slug: "belt-type-i",
      title: "Belt — Type I",
      category: "craft",
      year: 2024,
      medium: "Bridle leather, solid brass",
      description: "First standardized belt pattern from the bench — cut, edged and stitched in small batches rather than made to order, so hardware and strap tension stay consistent across the run.",
      artistId: "founder",
      status: "Editioned",
      images: [
        { src: "assets/archive/craft-belt-type-i-cover.jpg", alt: "Placeholder study for Belt — Type I — strap and hardware", role: "cover" },
      ],
      metadata: {
        accession: "HX-2024-011",
        coordinates: "STUDIO — BENCH 01",
        edition: "Small batch",
        dimensions: "38 mm strap",
        sessionInfo: null,
        pressRef: null,
      },
    },
    {
      slug: "corrosion-study",
      title: "Corrosion Study",
      category: "experimental",
      year: 2025,
      medium: "Etched steel, ink, resin",
      description: "Acid-etched steel plate reworked with hand-inked linework and sealed in resin. Part of an open-ended series documenting material breakdown as a deliberate process rather than a defect.",
      artistId: "resident-01",
      status: "In Studio",
      images: [
        { src: "assets/archive/experimental-corrosion-study-cover.jpg", alt: "Placeholder study for Corrosion Study — etched surface and grid", role: "cover" },
      ],
      metadata: {
        accession: "HX-2025-006",
        coordinates: "LAB — UNCATALOGUED",
        edition: "Unique",
        dimensions: "30 × 30 cm",
        sessionInfo: null,
        pressRef: null,
      },
    },
  ],
};
