/* ==========================================================================
   HOT.INX — ARCHIVE (one unified archive, filterable — pass 4, item 2)
   Flat, sharp, matte. Renders from the structured archive model; every
   piece links to its record by slug. ONE archive: category filters are
   lightweight route state (?filter=<category>) on this same section —
   no per-category pages, no duplicated records.

   window.HIX_ARCHIVE_APPLY(id|null) is the single entry point for
   filtering — the homepage category rows call it (cover.js) and the
   in-section filter row calls it, so the state can change without
   returning home or reloading.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const grid = document.getElementById('archive-grid');
  const label = document.getElementById('archive-label');
  const title = document.getElementById('archive-title');
  const section = document.getElementById('archive');
  if (!grid || !DATA || !window.getAllWork) return;

  title.textContent = DATA.archive.title;

  const categories = window.HIX_ARCHIVE_CATEGORIES || [];
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  const disciplineOf = (work) => {
    const c = categories.find(cat => cat.id === work.category);
    return (c ? c.label : work.category).toUpperCase();
  };

  /* ---- filter row (rendered once, active state updated per filter) --- */
  let filterRow = document.getElementById('archive-filter');
  if (!filterRow) {
    filterRow = document.createElement('div');
    filterRow.id = 'archive-filter';
    filterRow.className = 'archive-filter';
    filterRow.setAttribute('role', 'navigation');
    filterRow.setAttribute('aria-label', 'Archive filters');
    grid.parentNode.insertBefore(filterRow, grid);
  }
  const filters = [{ id: null, label: 'All' }].concat(categories);
  filterRow.innerHTML = filters.map(f => `
    <a href="index.html${f.id ? `?filter=${f.id}` : ''}#archive"
       data-filter="${f.id || ''}" data-cursor="interactive">${f.label.toUpperCase()}</a>
  `).join('<span class="archive-filter__sep" aria-hidden="true">·</span>');

  /* ---- render ---- */
  let activeFilter = null;

  function pieceHTML(work) {
    const cover = window.getCoverImage(work);
    const discipline = disciplineOf(work);
    return `
    <a class="piece" href="record.html?slug=${work.slug}" data-cursor="interactive" data-cursor-label="${discipline} — VIEW RECORD">
      <span class="piece__label">${discipline}</span>
      <img class="piece__img" src="${cover ? cover.src : ''}" alt="${cover ? cover.alt : work.title}" loading="lazy" />
      <div class="piece__meta">
        <div class="piece__title">${work.title}</div>
        <div class="piece__rows">
          <div><span class="k">Material</span><span class="v">${work.medium}</span></div>
          <div><span class="k">Year</span><span class="v">${work.year || '—'}</span></div>
          <div><span class="k">Edition</span><span class="v">${work.metadata.edition || '—'}</span></div>
          <div><span class="k">Coordinates</span><span class="v">${work.metadata.coordinates || '—'}</span></div>
        </div>
      </div>
    </a>
  `;
  }

  /* Editorial entries (item 7/8/11) — the archive can hold works AND
     publications. Reuses the EXISTING issue.type field from
     content/press.js (no new taxonomy) for the RESIDUAL ECHO/HOT.PRESS
     distinction; reuses the exact .piece card grammar so it sits in the
     grid without a second visual language. Links straight into the
     article — the archive entry itself is the "enter the article"
     action. Shown in the unfiltered (ALL) view and under the PRESS
     filter — PRESS is a real category chip (content/schema.js), sourced
     from editorial entries instead of work records rather than forcing
     articles to pretend to be physical works. */
  function editorialPieceHTML(issue) {
    const artwork = window.getIssueArtwork ? window.getIssueArtwork(issue) : null;
    const cover = artwork ? window.getCoverImage(artwork) : null;
    const catLabel = issue.type === 'visual' ? 'RESIDUAL ECHO' : 'HOT.PRESS';
    return `
    <a class="piece piece--editorial" href="press.html?slug=${issue.slug}" data-cursor="interactive" data-cursor-label="${catLabel} — READ ARTICLE">
      <span class="piece__label">${catLabel}</span>
      <img class="piece__img" src="${cover ? cover.src : ''}" alt="${cover ? cover.alt : issue.title}" loading="lazy" />
      <div class="piece__meta">
        <div class="piece__title">${issue.title}</div>
        <div class="piece__rows">
          <div><span class="k">Type</span><span class="v">Written</span></div>
          <div><span class="k">Issue</span><span class="v">${issue.issue}</span></div>
          <div><span class="k">Edition</span><span class="v">${issue.meta.edition || '—'}</span></div>
          <div><span class="k">Enter</span><span class="v">Read Article →</span></div>
        </div>
      </div>
    </a>
  `;
  }

  function render(filterId) {
    activeFilter = filterId || null;
    const cat = categories.find(c => c.id === activeFilter);

    // state made obvious in the section head
    label.textContent = DATA.archive.label + (cat ? ` — ${cat.label.toUpperCase()}` : '');

    // active filter chip
    filterRow.querySelectorAll('a').forEach(a => {
      a.classList.toggle('is-active', (a.getAttribute('data-filter') || null) === activeFilter);
    });

    const works = activeFilter === 'press' ? [] : (activeFilter ? window.getWorkByCategory(activeFilter) : window.getAllWork());
    const editorial = (!activeFilter || activeFilter === 'press')
      ? ((window.getEditorialByType ? window.getEditorialByType('written') : []))
      : [];

    if (!works.length && !editorial.length) {
      // graceful empty state — never a broken/blank grid
      grid.classList.add('is-sparse');
      grid.innerHTML = `
        <div class="archive-empty">
          <span class="t-meta dim">NO RECORDS — ${cat ? cat.label.toUpperCase() : 'ARCHIVE'} — YET TO BE CATALOGUED</span>
          <a class="t-meta" href="index.html#archive" data-filter="" data-cursor="interactive">VIEW ALL →</a>
        </div>
      `;
      bindTouch();
      return;
    }

    grid.classList.toggle('is-sparse', !!activeFilter);
    grid.innerHTML = works.map(pieceHTML).join('') + editorial.map(editorialPieceHTML).join('');
    bindTouch();
  }

  /* Touch fallback for the metadata reveal: first tap opens the flat
     strip (and does NOT navigate), second tap follows the record link. */
  function bindTouch() {
    if (!isTouch) return;
    const pieces = Array.from(grid.querySelectorAll('.piece'));
    pieces.forEach(p => {
      p.addEventListener('click', (e) => {
        const already = p.classList.contains('is-touched');
        if (!already) {
          e.preventDefault();
          pieces.forEach(other => other.classList.remove('is-touched'));
          p.classList.add('is-touched');
        }
      });
    });
  }

  /* ---- single filtering entry point (also used by cover.js) ---------- */
  window.HIX_ARCHIVE_APPLY = function (filterId, scroll) {
    render(filterId);
    history.replaceState(null, '', `${window.location.pathname}${filterId ? `?filter=${filterId}` : ''}#archive`);
    if (scroll && section) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  /* in-section filter changes — no reload, no returning home */
  filterRow.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-filter]');
    if (!a) return;
    e.preventDefault();
    window.HIX_ARCHIVE_APPLY(a.getAttribute('data-filter') || null, false);
  });
  grid.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-filter]'); // empty-state VIEW ALL
    if (!a) return;
    e.preventDefault();
    window.HIX_ARCHIVE_APPLY(null, false);
  });

  /* ---- initial state from route (?filter=) --------------------------- */
  const initial = new URLSearchParams(window.location.search).get('filter');
  const valid = categories.some(c => c.id === initial) ? initial : null;
  render(valid);
})();
