/* ==========================================================================
   HOT.INX — BOOKINGS PAGE (chrome + mount)
   --------------------------------------------------------------------------
   Page-specific chrome for bookings.html: the About/Trust framing —
   opening statement, how-it-works, selected work, studio notes/policy,
   newsletter, final CTA. The actual booking interaction (artist profile,
   consultation/commission flow, submission, status record) is NOT
   defined here — it is mounted from the single shared implementation in
   js/booking-flow.js, the exact same one the homepage DXTR section uses.
   This page remains reachable directly (compatibility / direct link);
   the primary entry points (top nav, INDEX) now route to the homepage
   DXTR/booking section instead of here.
   ========================================================================== */

(function () {
  const root = document.getElementById('bookings-root');
  const CFG = window.HIX_BOOKING;
  if (!root || !CFG || !window.mountBookingFlow) return;

  const C = CFG.copy;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.innerHTML = `
    <section class="bk-opening container">
      <div class="bk-opening__meta">
        <span class="t-meta dim">${C.kicker}</span>
        <span class="t-meta dim">ARTIST-REVIEWED — NO ACCOUNT REQUIRED</span>
      </div>
      <h1 class="bk-opening__statement t-gothic">Bookings</h1>
      <p class="bk-opening__lede">${C.statement}</p>
      <p class="bk-opening__strap t-meta dim">${C.strap.toUpperCase()}</p>
    </section>

    <section class="bk-how container" aria-label="How it works">
      ${C.howItWorks.map(s => `
        <div class="bk-how__step">
          <span class="t-meta dim">${s.num}</span>
          <span class="bk-how__title">${s.title}</span>
          <p class="bk-how__text">${s.text}</p>
        </div>
      `).join('')}
    </section>

    <div class="bk-mount" id="bk-mount"></div>

    <section class="bk-work container" id="bk-work" aria-label="Selected work"></section>

    <section class="bk-trust container" aria-label="Studio notes">
      <div class="bk-trust__head">
        <span class="t-meta dim">STUDIO NOTES</span>
      </div>
      <div class="bk-trust__grid">
        ${C.trust.map(t => `
          <div class="bk-trust__item">
            <span class="t-meta dim">${t.k.toUpperCase()}</span>
            <p>${t.v}</p>
          </div>
        `).join('')}
      </div>
      <div id="bk-policy-mount"></div>
    </section>

    <section class="bk-news container" id="bk-news" aria-label="Newsletter"></section>

    <section class="bk-final container">
      <button class="bk-final__cta" id="bk-final-cta" type="button" data-cursor="interactive">
        ${C.finalCta.toUpperCase()} <span aria-hidden="true">↑</span>
      </button>
    </section>
  `;

  /* ---- the ONE shared booking implementation ---- */
  window.mountBookingFlow(document.getElementById('bk-mount'), { bare: false });

  /* ---- the ONE shared policy + newsletter implementations ---- */
  if (window.mountBookingPolicy) window.mountBookingPolicy(document.getElementById('bk-policy-mount'));
  if (window.mountNewsletter) window.mountNewsletter(document.getElementById('bk-news'));

  /* ---- Selected work — credibility through the archive (no duplication) ---- */
  (function SelectedWork() {
    const el = document.getElementById('bk-work');
    const works = (window.getAllWork ? window.getAllWork() : []).slice(0, 3);
    if (!works.length) { el.remove(); return; }
    el.innerHTML = `
      <div class="bk-work__head">
        <span class="t-meta dim">FROM THE ARCHIVE</span>
        <a class="t-meta dim" href="index.html#archive" data-cursor="interactive">VIEW ARCHIVE →</a>
      </div>
      <div class="bk-work__row">
        ${works.map(w => {
          const cv = window.getCoverImage(w);
          return cv ? `
            <a class="bk-work__item" href="record.html?slug=${w.slug}"
               data-cursor="interactive" data-cursor-label="${w.title.toUpperCase()} — VIEW RECORD">
              <img src="${cv.src}" alt="${cv.alt}" loading="lazy" />
              <span class="t-meta dim">${w.metadata.accession || ''} — ${w.title}</span>
            </a>` : '';
        }).join('')}
      </div>
    `;
  })();

  document.getElementById('bk-final-cta').addEventListener('click', () => {
    document.getElementById('bk-flow').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  });
})();
