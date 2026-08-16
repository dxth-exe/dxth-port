/* ==========================================================================
   HOT.INX — THRESHOLD
   Coordinates/issue metadata stamp into place, then dismiss. Skippable
   immediately via click/tap/key. Auto-dismisses shortly after if not
   skipped. No progress bar, no spinner — this is not a loading screen.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const el = document.getElementById('threshold');
  if (!el || !DATA) return;

  el.innerHTML = `
    <svg class="threshold__mark" viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg">
      <circle cx="17" cy="17" r="11" fill="none" stroke="var(--color-ink-primary)" stroke-width="1"/>
      <line x1="17" y1="1" x2="17" y2="6" stroke="var(--color-ink-primary)" stroke-width="1"/>
      <line x1="17" y1="28" x2="17" y2="33" stroke="var(--color-ink-primary)" stroke-width="1"/>
      <line x1="1" y1="17" x2="6" y2="17" stroke="var(--color-ink-primary)" stroke-width="1"/>
      <line x1="28" y1="17" x2="33" y2="17" stroke="var(--color-ink-primary)" stroke-width="1"/>
    </svg>
    <span class="threshold__line threshold__line--issue">${DATA.meta.issue} — ${DATA.meta.issueNote}</span>
    <span class="threshold__line threshold__line--coord">${DATA.meta.coordinates} — ${DATA.meta.location}</span>
    <span class="threshold__skip">Click anywhere to enter</span>
  `;

  // Stamp in shortly after paint
  requestAnimationFrame(() => setTimeout(() => el.classList.add('is-stamped'), 60));

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    el.classList.add('is-dismissed');
    document.body.style.overflow = '';
  }

  document.body.style.overflow = 'hidden';
  el.addEventListener('click', dismiss);
  window.addEventListener('keydown', dismiss, { once: true });
  window.addEventListener('touchstart', dismiss, { once: true });

  // Auto-dismiss — brief, per spec (~1.6s stamp + short hold)
  setTimeout(dismiss, 1900);
})();
