/* ==========================================================================
   HOT.PRESS — MODULAR EDITORIAL / ARTICLE TEMPLATE (refinement pass 3)
   --------------------------------------------------------------------------
   ONE reusable article page. Every article = the same fixed frame
   (header → title → standfirst → byline → [main column ← BLOCKS] +
   [aside ← relationships] → back link) with the main column composed
   from the entry's `blocks` array via the registry below.

   Adding a future article = adding ONE entry to content/press.js with
   its own block composition. No new HTML, no new page structure:

     ARTICLE A: body → artworkCarousel → body        (this sample)
     ARTICLE B: image → body → pullquote             (just data)

   Written (HOT.PRESS) and future visual (RESIDUAL ECHO) records share
   this template — a visual record simply composes image/imageSequence
   blocks. Not a CMS: a render registry over the existing data model.
   ========================================================================== */

(function () {
  const root = document.getElementById('press-root');
  if (!root || !window.getIssueBySlug) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || 'permanent-marks';
  const issue = window.getIssueBySlug(slug);

  if (!issue) {
    root.innerHTML = `
      <div class="press container">
        <p class="t-meta dim">ISSUE NOT FOUND</p>
        <h1 class="press__title t-gothic">No issue for "${slug}"</h1>
        <a class="press__back" href="index.html" data-cursor="interactive">← Back to Index</a>
      </div>
    `;
    document.title = 'Issue not found — HOT.PRESS';
    return;
  }

  document.title = `${issue.title} — HOT.PRESS Issue ${issue.issue}`;

  const categories = window.HIX_ARCHIVE_CATEGORIES || [];
  const categoryLabel = (work) => {
    const c = categories.find(cat => cat.id === work.category);
    return (c ? c.label : work.category).toUpperCase();
  };

  /* ------------------------------------------------------------------ */
  /* BLOCK REGISTRY — each entry renders one configurable block.        */
  /* Unknown types are skipped silently so future block types never     */
  /* break older builds of this template.                               */
  /* ------------------------------------------------------------------ */

  const workCard = (work, mod) => {
    const cover = window.getCoverImage(work);
    if (!cover) return '';
    return `
      <a class="${mod}" href="record.html?slug=${work.slug}"
         data-cursor="interactive" data-cursor-label="${categoryLabel(work)} — VIEW RECORD">
        <span class="${mod}-frame"><img src="${cover.src}" alt="${cover.alt}" loading="lazy" /></span>
        <span class="${mod}-caption">
          <span class="${mod}-title">${work.title}</span>
          <span class="t-meta dim">${work.metadata.accession || ''} — ${categoryLabel(work)} — ${work.year || ''}</span>
        </span>
      </a>
    `;
  };

  const BLOCKS = {
    intro: (b) => `<p class="press__intro">${b.text}</p>`,

    body: (b) => (b.paragraphs || []).map(par => `<p>${par}</p>`).join(''),

    subheading: (b) => `<h2 class="press__subhead t-heading">${b.text}</h2>`,

    pullquote: (b) => `
      <blockquote class="press__pull">
        <p>${b.text}</p>
        ${b.source ? `<cite class="t-meta dim">${b.source}</cite>` : ''}
      </blockquote>`,

    image: (b) => `
      <figure class="press__figure">
        <img src="${b.src}" alt="${b.alt || ''}" loading="lazy" />
        ${b.caption ? `<figcaption class="t-meta dim">${b.caption}</figcaption>` : ''}
      </figure>`,

    imageSequence: (b) => `
      <div class="press__sequence">
        ${(b.images || []).map(img => `
          <figure class="press__figure">
            <img src="${img.src}" alt="${img.alt || ''}" loading="lazy" />
            ${img.caption ? `<figcaption class="t-meta dim">${img.caption}</figcaption>` : ''}
          </figure>
        `).join('')}
      </div>`,

    /* Referenced artwork, viewable inside the article (item 6):
       restrained horizontal carousel — native scroll-snap, swipeable
       on touch, each card links to its existing record. */
    artworkCarousel: (b) => {
      const works = (b.works || [])
        .map(s => window.getWorkBySlug ? window.getWorkBySlug(s) : null)
        .filter(Boolean);
      if (!works.length) return '';
      return `
        <div class="press-carousel">
          <div class="press-carousel__head">
            <span class="t-meta dim">${b.label || 'REFERENCED ARTWORK'}</span>
            <span class="t-meta dim">${String(works.length).padStart(2, '0')} — SWIPE / SCROLL</span>
          </div>
          <div class="press-carousel__track">
            ${works.map(w => workCard(w, 'press-carousel__item')).join('')}
          </div>
        </div>`;
    },

    externalLink: (b) => `
      <a class="press__ext" href="${b.href}" data-cursor="interactive" rel="noopener">
        ${b.label} <span aria-hidden="true">→</span>
      </a>`,

    closing: (b) => `<p class="press__closing">${b.text}</p>`,
  };

  function renderBlocks(entry) {
    if (Array.isArray(entry.blocks) && entry.blocks.length) {
      return entry.blocks
        .map(b => (BLOCKS[b.type] ? BLOCKS[b.type](b) : ''))
        .join('');
    }
    // legacy fallback: plain paragraphs
    return (entry.body || []).map(par => `<p>${par}</p>`).join('');
  }

  /* ------------------------------------------------------------------ */
  /* ARTICLE FRAME — fixed template; relationships drive the aside.     */
  /* ------------------------------------------------------------------ */

  const records = window.getIssueRecords(slug);
  /* issue.associatedWork + getIssueArtwork() remain in the content model
     (relationships preserved per item 3); this template simply no longer
     renders the standalone card — the carousel is the artwork surface. */

  root.innerHTML = `
    <article class="press container">
      <div class="press__head">
        <span class="t-meta dim">${issue.kicker}</span>
        <span class="press__status">${issue.meta.published}</span>
      </div>

      <h1 class="press__title t-gothic">${issue.title}</h1>

      <p class="press__standfirst">${issue.standfirst}</p>

      <div class="press__byline">
        <!-- Publication/category designation (item 7) — reads the
             EXISTING issue.type field (content/press.js: "written" for
             HOT.PRESS, reserved "visual" for the future Residual Echo
             record type). No new taxonomy invented. -->
        <span class="press__category t-meta">${issue.type === 'visual' ? 'RESIDUAL ECHO' : 'HOT.PRESS'}</span>
        <span class="t-meta dim">ISSUE ${issue.issue}</span>
        <span class="t-meta dim">${issue.meta.edition}</span>
        ${issue.meta.words && issue.meta.words !== '—' ? `<span class="t-meta dim">WORDS — ${issue.meta.words}</span>` : ''}
      </div>

      <div class="press__body">
        <div class="press__text">
          ${renderBlocks(issue)}
        </div>

        <aside class="press__aside">
          ${(() => {
            /* ARCHIVE context module (pass 4, item 3) — replaces the
               redundant Associated Artwork card (the in-article carousel
               is now the primary artwork surface). The associatedWork
               relationship and getIssueArtwork() remain in the data
               model, untouched. This module is archive NAVIGATION:
               a few small records from beyond the article's own
               references, then the way into the full archive. */
            const inArticle = new Set();
            (issue.blocks || []).forEach(b => (b.works || []).forEach(sl => inArticle.add(sl)));
            records.forEach(w => inArticle.add(w.slug));
            const all = window.getAllWork ? window.getAllWork() : [];
            let thumbs = all.filter(w => !inArticle.has(w.slug)).slice(0, 3);
            if (thumbs.length < 3) thumbs = thumbs.concat(all.filter(w => !thumbs.includes(w)).slice(0, 3 - thumbs.length));
            if (!thumbs.length) return '';
            return `
              <div class="press__archive-nav">
                <span class="t-meta dim">ARCHIVE</span>
                <div class="press__archive-thumbs">
                  ${thumbs.map(w => {
                    const cv = window.getCoverImage(w);
                    return cv ? `
                      <a class="press__thumb" href="record.html?slug=${w.slug}"
                         data-cursor="interactive" data-cursor-label="${categoryLabel(w)} — ${w.title.toUpperCase()}">
                        <img src="${cv.src}" alt="${cv.alt}" loading="lazy" />
                      </a>` : '';
                  }).join('')}
                </div>
                <a class="press__archive-link t-meta" href="index.html#archive" data-cursor="interactive">
                  VIEW ARCHIVE <span aria-hidden="true">→</span>
                </a>
              </div>
            `;
          })()}

          <!-- REFERENCED RECORDS (item 6): removed from visible
               presentation — the in-article artworkCarousel is already
               the reference mechanism. The underlying records data is
               NOT deleted: it still feeds the ARCHIVE module's
               exclusion set above, so this remains a one-line
               presentation change, not a data change. -->

          ${issue.presentation3d && issue.presentation3d.status === 'upcoming' ? `
            <!-- RELATED ISSUE — future 3D presentation. Architecturally
                 present via issue.presentation3d, deliberately inactive.
                 Content flips status to "live" + href when the
                 interactive magazine exists. Nothing simulated. -->
            <div class="press__related-issue">
              <span class="t-meta dim">RELATED ISSUE</span>
              <span class="press__future t-meta dim" aria-disabled="true">
                VIEW IN 3D ISSUE <span aria-hidden="true">→</span>
                <span class="press__future-tag">IN DEVELOPMENT</span>
              </span>
            </div>
          ` : ''}
        </aside>
      </div>

      <div class="press__pagination">
        <a class="press__back" href="index.html" data-cursor="interactive">← Back to Index</a>
        ${(() => {
          /* Editorial pagination (item 8) — reuses the EXISTING issues
             array order (content/press.js) as the sequence; no second
             ordering system. With one article today, next-article
             renders as a quiet, genuinely disabled state rather than
             a link to nowhere — the structure is ready the moment a
             second issue is added, with no page changes required. */
          const all = (window.HIX_PRESS && window.HIX_PRESS.issues) || [];
          const i = all.findIndex(x => x.slug === issue.slug);
          const next = i !== -1 && i < all.length - 1 ? all[i + 1] : null;
          return next
            ? `<a class="press__next" href="press.html?slug=${next.slug}" data-cursor="interactive">${next.title} — Next Article →</a>`
            : `<span class="press__next is-disabled" aria-disabled="true">Next Article — Coming Soon</span>`;
        })()}
      </div>
    </article>
  `;
})();
