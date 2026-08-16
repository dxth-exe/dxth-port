/* ==========================================================================
   HOT.INX — FLOATING NAVIGATION
   Two independent compact clusters (mark top-left, menu top-right).
   No full-width bar. Progressive disclosure: menu stays collapsed
   until requested.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;

  const markEl = document.getElementById('nav-mark');
  const clusterEl = document.getElementById('nav-cluster');
  const panelEl = document.getElementById('nav-panel');
  if (!markEl || !clusterEl || !panelEl || !DATA) return;

  markEl.innerHTML = `
    <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="5" fill="none" stroke="var(--color-ink-primary)" stroke-width="1"/>
      <line x1="8" y1="0" x2="8" y2="2.5" stroke="var(--color-ink-primary)" stroke-width="1"/>
      <line x1="8" y1="13.5" x2="8" y2="16" stroke="var(--color-ink-primary)" stroke-width="1"/>
    </svg>
    <span>HOT<em>.</em>INX</span>
  `;

  clusterEl.innerHTML = `
    <span class="nav-cluster__coord">${DATA.meta.coordinates}</span>
    <button class="nav-cluster__toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-panel">
      <span class="dot"></span> Index
    </button>
  `;

  panelEl.innerHTML = DATA.nav.map(item => `<a href="${item.href}">${item.label}</a>`).join('');

  const toggle = document.getElementById('nav-toggle');
  toggle.addEventListener('click', () => {
    const open = panelEl.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.classList.toggle('is-selected', open);
  });

  document.addEventListener('click', (e) => {
    if (!panelEl.contains(e.target) && !toggle.contains(e.target)) {
      panelEl.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.classList.remove('is-selected');
    }
  });
})();
