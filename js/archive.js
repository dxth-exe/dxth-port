/* ==========================================================================
   HOT.INX — ARCHIVE (one representative section)
   Flat, sharp, matte — deliberately the opposite material treatment from
   the glass window. Hover/touch reveals a FLAT metadata strip (not glass)
   — this is the prototype's one representative metadata interaction.
   ========================================================================== */

(function () {
  const DATA = window.HIX_CONTENT;
  const grid = document.getElementById('archive-grid');
  const label = document.getElementById('archive-label');
  const title = document.getElementById('archive-title');
  if (!grid || !DATA) return;

  label.textContent = DATA.archive.label;
  title.textContent = DATA.archive.title;

  grid.innerHTML = DATA.archive.items.map(item => `
    <div class="piece" data-cursor="interactive" data-cursor-label="${item.discipline} — VIEW">
      <span class="piece__label">${item.discipline}</span>
      <img class="piece__img" src="${item.img}" alt="${item.title}" loading="lazy" />
      <div class="piece__meta">
        <div class="piece__title">${item.title}</div>
        <div class="piece__rows">
          <div><span class="k">Material</span><span class="v">${item.material}</span></div>
          <div><span class="k">Year</span><span class="v">${item.year}</span></div>
          <div><span class="k">Edition</span><span class="v">${item.edition}</span></div>
          <div><span class="k">Coordinates</span><span class="v">${item.coordinates}</span></div>
        </div>
      </div>
    </div>
  `).join('');

  // Touch fallback for the metadata reveal: tap toggles the flat strip
  // open (no hover on touch devices) — tap elsewhere closes it.
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) {
    const pieces = Array.from(grid.querySelectorAll('.piece'));
    pieces.forEach(p => {
      p.addEventListener('click', (e) => {
        const already = p.classList.contains('is-touched');
        pieces.forEach(other => other.classList.remove('is-touched'));
        if (!already) p.classList.add('is-touched');
      });
    });
  }
})();
