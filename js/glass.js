/* ==========================================================================
   HOT.INX — GLASS WINDOW
   The prototype's one significant glass content surface (outside nav
   + cursor). Serves as both the homepage's "in this issue" element and
   the HOT.PRESS preview — an interface window sitting above the archive,
   not another content card.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const el = document.getElementById('glass-window');
  if (!el || !DATA) return;

  const p = DATA.press;
  el.innerHTML = `
    <div class="glass-window__head">
      <span class="t-meta dim">${p.kicker}</span>
      <span class="glass-window__pages" aria-hidden="true">
        ${Array.from({ length: p.pages }).map(() => '<span></span>').join('')}
      </span>
    </div>
    <h3 class="glass-window__title t-gothic">${p.title}</h3>
    <p class="glass-window__body">${p.body}</p>
    <a class="glass-window__cta" href="${p.href || '#'}" data-cursor="interactive" data-cursor-label="HOT.PRESS — READ">
      ${p.cta} <span aria-hidden="true">→</span>
    </a>
  `;
})();

/* ---- Minimal footer — flat/archival, no glass, no new nav tree ---- */
(function () {
  const DATA = window.HIX_CONTENT;
  const el = document.getElementById('site-footer');
  if (!el || !DATA || !DATA.footer) return;
  el.innerHTML = `
    <span class="t-meta dim">${DATA.footer.line1}</span>
    <span class="t-meta dim">${DATA.footer.line2}</span>
  `;
})();
