/* ==========================================================================
   HOT.INX — CONTACT (canonical, homepage only)
   The single Contact destination for the whole site (refinement pass 3,
   item 4). Flat/archival, same section grammar as the archive head.
   Other pages never duplicate this — their CONTACT links navigate here.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const el = document.getElementById('contact');
  if (!el || !DATA || !DATA.contact) return;

  const c = DATA.contact;
  el.innerHTML = `
    <div class="contact__head">
      <div>
        <span class="t-meta dim">${c.label}</span>
        <h2 class="contact__title t-gothic">${c.title}</h2>
      </div>
    </div>
    <div class="contact__body">
      <a class="contact__email" href="mailto:${c.email}" data-cursor="interactive" data-cursor-label="WRITE">
        ${c.email} <span aria-hidden="true">→</span>
      </a>
      <div class="contact__lines">
        ${c.lines.map(line => `<span class="t-meta dim">${line}</span>`).join('')}
      </div>
    </div>
  `;
})();
