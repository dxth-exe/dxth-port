/* ==========================================================================
   HOT.INX — CONTACT (canonical, homepage only)
   Correction pass: LEFT = Contact/Email, RIGHT = Opening Hours (swapped
   from the previous Studio+Hours/Contact layout). Coordinates removed
   entirely — "by appointment" is sufficient studio status, folded as a
   quiet subline into the Hours column. Hours read from the single
   canonical source (content/booking.js HIX_BOOKING.hours); email stays
   at the site's existing heading scale — no oversized display treatment.
   Other pages never duplicate this section.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const CFG = window.HIX_BOOKING;
  const el = document.getElementById('contact');
  if (!el || !DATA || !DATA.contact) return;

  const c = DATA.contact;
  const hours = (CFG && CFG.hours) || null;
  const wa = c.whatsapp || null;

  el.innerHTML = `
    <div class="contact__head">
      <div>
        <span class="t-meta dim">${c.label}</span>
        <h2 class="contact__title t-gothic">${c.title}</h2>
      </div>
      <span class="t-meta dim">${c.note || ''}</span>
    </div>
    <div class="contact__cols">
      <div class="contact__col">
        <span class="contact__col-label">Contact / Email</span>
        <a class="contact__email" href="mailto:${c.email}" data-cursor="interactive" data-cursor-label="WRITE">${c.email}</a>
        ${wa ? `
          <span class="contact__line contact__line--mono">
            WHATSAPP — ${wa.href ? `<a href="${wa.href}" target="_blank" rel="noopener" data-cursor="interactive">${wa.number}</a>` : `${wa.number} — PENDING`}
          </span>
        ` : ''}
      </div>
      <div class="contact__col">
        <span class="contact__col-label">Opening Hours</span>
        <span class="contact__line contact__line--mono">STUDIO — BY APPOINTMENT</span>
        ${hours ? hours.rows.map(r => `
          <span class="contact__line contact__line--mono">${r.days} — ${r.time}</span>
        `).join('') : ''}
      </div>
    </div>
  `;
})();
