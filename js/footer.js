/* ==========================================================================
   HOT.INX — FOOTER
   Minimal, flat, archival — closes the page the way a colophon closes a
   printed issue. No glass, no secondary nav tree, no new interaction.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const el = document.getElementById('site-footer');
  if (!el || !DATA || !DATA.footer) return;

  const navLinks = (DATA.nav || []).map(item => `<a href="${item.href}">${item.label}</a>`).join('');

  el.innerHTML = `
    <nav class="site-footer__nav" aria-label="Footer">${navLinks}</nav>
    <div class="site-footer__meta">
      <a class="t-meta dim" href="mailto:${DATA.footer.contactEmail}">${DATA.footer.contactEmail}</a>
      <span class="t-meta dim">${DATA.footer.copyright}</span>
    </div>
  `;
})();
