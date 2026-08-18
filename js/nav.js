/* ==========================================================================
   HOT.INX — GLOBAL NAVIGATION (centralized — the ONLY nav implementation)
   Rendered identically on every page:

     HOT.INX (mark, persistent)                    INDEX (persistent)
                WORK · STUDIO · BOOKINGS · CONTACT (primary, calm)

   — MARK: the persistent identity/home control, labelled DR DXTH
     (interface label ONLY — the artist's formal profile identity is
     DXTR DXTH and lives in content/entities.js; never swap the two).
     Single click/tap → HOT.INX Work/home. Double click/tap → future
     DXTR DXTH full profile (Phase B). Until Phase B exists, the double gesture
     gracefully indicates the destination ("DXTR PROFILE — PHASE B")
     instead of faking a page. Phase B swaps ONE function
     (HIX_MARK_ACTIONS.double) for the real navigation.
   — TWO MUTUALLY EXCLUSIVE STATES (Phase A pass 4, item 1):
       TOP / ORIENTATION MODE  → mark + PRIMARY NAV. INDEX hidden.
       CONTENT / ARCHIVE MODE  → mark + INDEX. Primary nav hidden.
     The mode is a pure function of position with a hysteresis band
     (enter content past TOP_EXIT, return to top below TOP_ENTER), so
     the boundary never flickers. Upward scrolling inside content does
     NOT restore the primary nav — only reaching essentially the top
     does, and at that same moment INDEX leaves. The two systems are
     never visible together.
   — INDEX (content mode only): gradually subdued while reading
     downward (opacity floor), restored by meaningful upward scroll,
     hover/focus, or an open panel. State preserved when scrolling
     stops.
   — CANONICAL ANCHORS: any nav link that resolves to an anchor on the
     CURRENT page smooth-scrolls instead of jumping (Contact on the
     homepage, Work→archive on the homepage). Links to anchors on OTHER
     pages navigate normally. href="#" placeholders are inert.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;

  const markEl = document.getElementById('nav-mark');
  const clusterEl = document.getElementById('nav-cluster');
  const panelEl = document.getElementById('nav-panel');
  if (!markEl || !clusterEl || !panelEl || !DATA) return;

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onHome = /(^|\/)index\.html$|\/$/.test(window.location.pathname);

  /* ---- HOT.INX mark ------------------------------------------------- */

  const HIX_MARK_ACTIONS = {
    single() {
      if (onHome) {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      } else {
        window.location.href = 'index.html';
      }
    },
    /* Double click/tap → the Artist/profile section (#dxtr-booking).
       Same page: smooth-scroll directly. Elsewhere: navigate to the
       homepage with the anchor, landing there on load — no new profile
       page, never bookings.html. */
    double() {
      if (onHome) {
        const target = document.getElementById('dxtr-booking');
        if (target) {
          target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
          history.replaceState(null, '', '#dxtr-booking');
        }
      } else {
        window.location.href = 'index.html#dxtr-booking';
      }
    },
  };
  window.HIX_MARK_ACTIONS = HIX_MARK_ACTIONS;

  markEl.innerHTML = `
    <a class="nav-mark__link" href="index.html" data-cursor="interactive" aria-label="DR DXTH — HOT.INX home">
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="5" fill="none" stroke="var(--color-ink-primary)" stroke-width="1"/>
        <line x1="8" y1="0" x2="8" y2="2.5" stroke="var(--color-ink-primary)" stroke-width="1"/>
        <line x1="8" y1="13.5" x2="8" y2="16" stroke="var(--color-ink-primary)" stroke-width="1"/>
      </svg>
      <span>DR&nbsp;DXTH</span>
    </a>
  `;

  /* Graceful Phase B notice — flat mono chip beneath the mark, single
     appearance, auto-dismiss. Same material as the cursor label. */
  let noticeTimer = null;
  function showMarkNotice(text) {
    let n = document.getElementById('nav-mark-notice');
    if (!n) {
      n = document.createElement('span');
      n.id = 'nav-mark-notice';
      n.className = 'nav-mark-notice';
      markEl.appendChild(n);
    }
    n.textContent = text;
    n.classList.add('is-shown');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => n.classList.remove('is-shown'), 1800);
  }

  /* Click-intent resolver — distinguishes single from double so the
     double gesture stays clean (mouse and touch alike; touch-action:
     manipulation on the link suppresses double-tap zoom). */
  const DOUBLE_WINDOW = 280;
  let clickTimer = null;
  markEl.querySelector('.nav-mark__link').addEventListener('click', (e) => {
    e.preventDefault();
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = null;
      HIX_MARK_ACTIONS.double();
      return;
    }
    clickTimer = setTimeout(() => {
      clickTimer = null;
      HIX_MARK_ACTIONS.single();
    }, DOUBLE_WINDOW);
  });

  /* ---- PRIMARY NAV (global, upper-middle) ---------------------------- */

  let primaryEl = document.getElementById('nav-primary');
  if (!primaryEl) {
    primaryEl = document.createElement('nav');
    primaryEl.id = 'nav-primary';
    primaryEl.className = 'nav-primary';
    primaryEl.setAttribute('aria-label', 'Primary');
    document.body.appendChild(primaryEl);
  }
  primaryEl.innerHTML = (DATA.primaryNav || []).map(item =>
    `<a href="${item.href}" data-cursor="interactive"${item.filter !== undefined ? ` data-filter="${item.filter}"` : ''}>${item.label}</a>`
  ).join('<span class="nav-primary__sep" aria-hidden="true">·</span>');

  /* ---- INDEX cluster + panel ----------------------------------------- */

  clusterEl.innerHTML = `
    <span class="nav-cluster__clock" id="nav-clock"></span>
    <button class="nav-cluster__toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-panel">
      <span class="dot"></span> Index
    </button>
  `;

  /* Full-screen desktop INDEX: current local time replaces coordinates
     (item 9). Restrained mono format, e.g. "12:08 WAT" — the timezone
     abbreviation comes from the browser's own Intl data, never
     hardcoded, so it's correct for whoever is actually looking at it.
     Same responsive rule as the coordinate span it replaces (desktop
     only); updates every 30s, not a ticking clock. */
  const clockEl = document.getElementById('nav-clock');
  function formatClock(date) {
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    let tz = '';
    try {
      tz = new Intl.DateTimeFormat([], { timeZoneName: 'short' }).formatToParts(date)
        .find(p => p.type === 'timeZoneName')?.value || '';
    } catch { /* Intl not available — time alone is still useful */ }
    return tz ? `${time} ${tz}` : time;
  }
  function tickClock() { if (clockEl) clockEl.textContent = formatClock(new Date()); }
  tickClock();
  setInterval(tickClock, 30000);

  panelEl.innerHTML = DATA.nav.map(item =>
    `<a href="${item.href}"${item.filter !== undefined ? ` data-filter="${item.filter}"` : ''}>${item.label}</a>`
  ).join('');

  const toggle = document.getElementById('nav-toggle');
  toggle.addEventListener('click', () => {
    const open = panelEl.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.classList.toggle('is-selected', open);
    if (open) setIndexFade(0);
  });

  document.addEventListener('click', (e) => {
    if (!panelEl.contains(e.target) && !toggle.contains(e.target)) {
      panelEl.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.classList.remove('is-selected');
    }
  });

  /* ---- Canonical anchor routing (item 4) ------------------------------
     Delegated: same-page anchors smooth-scroll; "#" placeholders are
     inert; everything else navigates normally (the browser lands on the
     anchor of the destination page, e.g. index.html#contact). */
  /* ---- Canonical anchor routing (item 4; extended for archive       */
  /*      filter-carrying links — HOT.INX / PRESS in the INDEX panel   */
  /*      and top nav) --------------------------------------------- */
  /* Delegated: same-page anchors smooth-scroll; "#" placeholders are
     inert; links with data-filter apply the archive filter IN PLACE via
     the existing single filtering entry point (window.HIX_ARCHIVE_APPLY,
     js/archive.js) when already on the homepage — no reload, no second
     filtering system. Everything else navigates normally (the browser
     lands on the anchor of the destination page, and for filter-
     carrying hrefs the ?filter= param in the URL lets archive.js pick
     up the same state on a cold load from another page). */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href === '#') { e.preventDefault(); return; }
    const url = new URL(link.href, window.location.href);
    const samePage = url.pathname === window.location.pathname;
    const filterAttr = link.getAttribute('data-filter');

    if (samePage && filterAttr !== null && window.HIX_ARCHIVE_APPLY) {
      e.preventDefault();
      window.HIX_ARCHIVE_APPLY(filterAttr || null, true);
      return;
    }
    if (samePage && url.hash) {
      const target = document.querySelector(url.hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', url.hash);
      }
    }
  });

  /* ---- Scroll state machine — mode + INDEX presence ------------------
     MODE: 'top' below TOP_ENTER, 'content' above TOP_EXIT; the band
     between preserves the current mode (calm boundary, no snapping).
     INDEX fade runs only inside content mode. */
  const TOP_ENTER = 90;
  const TOP_EXIT = 200;
  const FADE_DIST = 380;
  const RESTORE_DIST = 150;
  const FLOOR = 0.4;

  let mode = null;
  let lastY = window.scrollY;
  let fade = 0;
  let idxUp = 0;
  let ticking = false;

  function closePanel() {
    panelEl.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('is-selected');
  }

  function setIndexFade(f) {
    fade = Math.max(0, Math.min(1, f));
    clusterEl.style.setProperty('--index-opacity', (1 - fade * (1 - FLOOR)).toFixed(3));
    if (fade === 0) idxUp = 0;
  }

  function setMode(next) {
    if (mode === next) return;
    mode = next;
    const top = mode === 'top';
    primaryEl.classList.toggle('is-hidden', !top);
    clusterEl.classList.toggle('is-hidden', top);
    if (top) { closePanel(); setIndexFade(0); }
  }

  function onScroll() {
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;

    if (y < TOP_ENTER) setMode('top');
    else if (y > TOP_EXIT) setMode('content');
    // inside the band: mode preserved

    if (mode !== 'content') return;

    /* INDEX presence within content mode */
    if (panelEl.classList.contains('is-open')) { setIndexFade(0); return; }
    if (dy > 0) { idxUp = 0; setIndexFade(fade + dy / FADE_DIST); }
    else if (dy < 0) { idxUp += -dy; if (idxUp > RESTORE_DIST) setIndexFade(0); }
  }

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });

  /* initial mode from the landing position (e.g. index.html#contact) */
  setMode(window.scrollY < TOP_EXIT ? 'top' : 'content');
})();
