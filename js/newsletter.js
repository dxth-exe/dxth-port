/* ==========================================================================
   HOT.INX — SHARED NEWSLETTER
   --------------------------------------------------------------------------
   ONE renderer for the newsletter signup, mounted on both bookings.html
   and the homepage. Wording sourced from content/booking.js
   HIX_BOOKING.copy.newsletter; the honestly-mocked "backend pending"
   behavior is identical wherever it's mounted — no second, divergent
   implementation.

   window.mountNewsletter(hostEl)
   ========================================================================== */

window.mountNewsletter = function mountNewsletter(hostEl) {
  const CFG = window.HIX_BOOKING;
  if (!hostEl || !CFG) return;
  const C = CFG.copy;

  hostEl.innerHTML = `
    <div class="bk-news__panel">
      <div>
        <h2 class="bk-news__title t-gothic">${C.newsletter.title}</h2>
        <div class="bk-news__lines">
          ${C.newsletter.lines.map(l => `<span class="t-meta dim">${l.toUpperCase()}</span>`).join('')}
        </div>
        <p class="t-meta dim bk-news__note">${C.newsletter.note.toUpperCase()}</p>
      </div>
      <div class="bk-news__form">
        <label class="t-meta dim" for="bk-news-email">EMAIL</label>
        <input id="bk-news-email" type="email" placeholder="you@example.com" autocomplete="email" />
        <button class="bk-btn" id="bk-news-sub" type="button" data-cursor="interactive">SUBSCRIBE</button>
        <span class="t-meta dim" id="bk-news-status"></span>
      </div>
    </div>
  `;
  hostEl.querySelector('#bk-news-sub').addEventListener('click', () => {
    const v = hostEl.querySelector('#bk-news-email').value.trim();
    const out = hostEl.querySelector('#bk-news-status');
    if (!v || !v.includes('@')) { out.textContent = 'ENTER A VALID EMAIL'; return; }
    out.textContent = 'NOTED — NEWSLETTER BACKEND PENDING';
  });
};
