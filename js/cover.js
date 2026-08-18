/* ==========================================================================
   HOT.INX — COVER (homepage hero)
   --------------------------------------------------------------------------
   Image-led hero: the actual Studio hero image (not recreated), the
   "Into the / Jet Black." statement, and two DISTINCT, unrelated actions:

     PREVIEW HERE   → opens the article preview panel (HOT.PRESS —
                       Permanent Marks), reusing Studio's exact
                       press-card pattern (same content model:
                       HIX_PRESS.studioHeroIssue; same classes:
                       studio-press-card / glass-window__*, already
                       loaded via css/studio.css).
     BOOK A SESSION  → plain anchor to #dxtr-booking. No JS needed; the
                       existing canonical-anchor handler in nav.js
                       already smooth-scrolls same-page hash links.

   Categories/index-list are NOT part of the hero — the archive keeps
   its own filter row (js/archive.js), unchanged. This file no longer
   renders or wires category rows at all.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const metaLine = document.getElementById('cover-meta-line');
  const pressCard = document.getElementById('cover-press-card');
  const cue = document.getElementById('cover-preview-cue');
  if (!metaLine || !DATA) return;

  metaLine.innerHTML = `
    <span class="t-meta">${DATA.meta.issue}</span>
    <span class="t-meta dim">${DATA.meta.issueNote}</span>
    <span class="t-meta dim">${DATA.meta.location}</span>
  `;

  /* FEATURED HERO (item 5) — image, statement lines, and strap all read
     from HIX_CONTENT.heroFeatured. Same markup/classes as before this
     pass; only the source of truth moved from static HTML into data,
     so a future featured record replaces this one object, not the
     section. No visual change. */
  const featured = DATA.heroFeatured;
  if (featured) {
    const img = document.getElementById('cover-field-img');
    if (img && featured.image) {
      img.src = featured.image.src;
      img.alt = featured.image.alt || '';
    }
    const statement = document.getElementById('cover-hero-statement');
    if (statement && featured.lines) {
      statement.innerHTML = featured.lines.map(line =>
        `<span class="studio-hero__line${line.gothic ? ' studio-hero__line--gothic t-gothic' : ''}">${line.text}</span>`
      ).join('');
    }
    const strap = document.getElementById('cover-strap');
    if (strap && featured.strap) strap.textContent = featured.strap;
  }

  // Article preview — the SAME association Studio's hero uses
  // (HIX_PRESS.studioHeroIssue), rendered with the exact press-card
  // markup/classes Studio already established. This is an article
  // preview, not an artist/booking surface.
  const heroIssue = (window.HIX_PRESS && window.getIssueBySlug)
    ? window.getIssueBySlug(window.HIX_PRESS.studioHeroIssue)
    : null;

  if (heroIssue && pressCard && cue) {
    pressCard.classList.add('studio-press-card');
    pressCard.innerHTML = `
      <div class="glass-window__head">
        <span class="t-meta dim">${heroIssue.kicker}</span>
        <span class="t-meta dim">${heroIssue.meta.edition}</span>
      </div>
      <h3 class="glass-window__title t-gothic">${heroIssue.title}</h3>
      <p class="glass-window__body">${heroIssue.standfirst}</p>
      <a class="glass-window__cta" href="press.html?slug=${heroIssue.slug}"
         data-cursor="interactive" data-cursor-label="HOT.PRESS — OPEN">
        Open Full Page <span aria-hidden="true">→</span>
      </a>
      ${heroIssue.presentation3d && heroIssue.presentation3d.status === 'upcoming' ? `
        <span class="studio-press-card__future t-meta dim" aria-disabled="true">
          VIEW IN 3D ISSUE — IN DEVELOPMENT
        </span>
      ` : ''}
    `;

    function setOpen(open) {
      pressCard.classList.toggle('is-open', open);
      pressCard.setAttribute('aria-hidden', String(!open));
      cue.setAttribute('aria-expanded', String(open));
    }
    cue.addEventListener('click', () => setOpen(!pressCard.classList.contains('is-open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', (e) => {
      if (!pressCard.classList.contains('is-open')) return;
      if (!pressCard.contains(e.target) && !cue.contains(e.target)) setOpen(false);
    });
  } else if (cue) {
    cue.style.display = 'none';
  }

  // Cursor-tracked light + holo tint on the hero field — unchanged
  // interaction, now sitting over one static image instead of a
  // crossfading stack (no categories to crossfade between anymore).
  const fieldEl = document.getElementById('cover-section');
  fieldEl.addEventListener('mousemove', (e) => {
    const rect = fieldEl.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * 100;
    const ly = ((e.clientY - rect.top) / rect.height) * 100;
    fieldEl.style.setProperty('--lx', `${lx}%`);
    fieldEl.style.setProperty('--ly', `${ly}%`);
  });
})();
