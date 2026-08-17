/* ==========================================================================
   HOT.INX — COVER (homepage index)
   Flat gothic masthead + coordinates, large artwork with a restrained
   cursor-tracked light, numbered index entries. Rendered from mock data.

   The artwork area is a stack of flat, sharp photographs (archive-layer
   content — no blur, no glass) that crossfades to match whichever index
   row is hovered/focused, so the index reads as a table of contents
   rather than a static banner. The cursor-tracked light + holo sheen
   keep running on top of whichever image is currently showing.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;

  const metaLine = document.getElementById('cover-meta-line');
  const artworkStack = document.getElementById('cover-artwork-stack');
  const artworkTag = document.getElementById('cover-artwork-tag');
  const indexList = document.getElementById('index-list');
  if (!metaLine || !DATA) return;

  metaLine.innerHTML = `
    <span class="t-meta">${DATA.meta.issue}</span>
    <span class="t-meta dim">${DATA.meta.issueNote}</span>
    <span class="t-meta dim">${DATA.meta.location}</span>
  `;

  // Layered <img> stack, one per discipline, crossfaded via opacity class.
  artworkStack.innerHTML = DATA.index.map((row, i) => `
    <img class="cover__artwork-img${i === 0 ? ' is-active' : ''}" data-id="${row.id}" src="${row.artwork}" alt="${row.tag}" />
  `).join('');
  const artworkImgs = Array.from(artworkStack.querySelectorAll('.cover__artwork-img'));

  function setTag(text) {
    artworkTag.innerHTML = `<span class="t-meta">${text}</span>`;
  }
  setTag(DATA.heroArtwork.tag);

  function activate(id) {
    const row = DATA.index.find(r => r.id === id);
    if (!row) return;
    artworkImgs.forEach(img => img.classList.toggle('is-active', img.dataset.id === id));
    setTag(row.tag);
  }

  indexList.innerHTML = DATA.index.map(row => `
    <a class="index-row" href="index.html?filter=${row.id}#archive" data-cursor="interactive" data-id="${row.id}">
      <span class="index-row__sheen" aria-hidden="true"></span>
      <span class="index-row__num t-meta">${row.num}</span>
      <span class="index-row__title">${row.title}</span>
      <span class="index-row__meta t-meta dim">${row.meta}</span>
    </a>
  `).join('');

  // Category → filtered archive (pass 4, item 2): rows carry a real
  // ?filter route for cold arrivals, but on this page they apply the
  // filter in place through the archive's single entry point and glide
  // to the section — one archive, no reload, no per-category pages.
  indexList.addEventListener('click', (e) => {
    const row = e.target.closest('.index-row');
    if (!row || !window.HIX_ARCHIVE_APPLY) return;
    e.preventDefault();
    window.HIX_ARCHIVE_APPLY(row.getAttribute('data-id'), true);
  });

  const rows = Array.from(indexList.querySelectorAll('.index-row'));
  rows.forEach(row => {
    const id = row.getAttribute('data-id');
    row.addEventListener('mouseenter', () => activate(id));
    row.addEventListener('focus', () => activate(id));

    // Holo sheen tracks the real cursor position within the row — the
    // interaction-only holographic accent per the design language doc.
    // Intensity is fully driven by --holo-opacity-active in tokens.css.
    row.addEventListener('mousemove', (e) => {
      const rect = row.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * 100;
      const sy = ((e.clientY - rect.top) / rect.height) * 100;
      row.style.setProperty('--sheen-x', `${sx}%`);
      row.style.setProperty('--sheen-y', `${sy}%`);
    });
  });

  // Touch: tapping a row previews it (activates artwork) without requiring
  // a second tap to navigate — mirrors hover behaviour on desktop.
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) {
    rows.forEach(row => {
      row.addEventListener('touchstart', (e) => {
        const already = row.classList.contains('is-touched');
        if (!already) {
          e.preventDefault();
          rows.forEach(r => r.classList.remove('is-touched'));
          row.classList.add('is-touched');
          activate(row.getAttribute('data-id'));
        }
      }, { passive: false });
    });
  }

  // Cursor-tracked light + holo tint on the hero/index field — real
  // motion, sits above whichever image is currently active, and spans
  // the whole field (hero text through the index), not a bounded box.
  const fieldEl = document.getElementById('cover-section');
  fieldEl.addEventListener('mousemove', (e) => {
    const rect = fieldEl.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * 100;
    const ly = ((e.clientY - rect.top) / rect.height) * 100;
    fieldEl.style.setProperty('--lx', `${lx}%`);
    fieldEl.style.setProperty('--ly', `${ly}%`);
  });
})();
