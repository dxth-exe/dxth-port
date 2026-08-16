/* ==========================================================================
   HOT.INX — RECORD PAGE
   Renders one work entry (via ?slug=) as an archival record. Pulls
   entirely through the data-model helpers in content/schema.js — this
   file has no knowledge of the data's shape beyond calling those helpers,
   so it stays reusable when a gallery/index page is built against the
   same model later.
   ========================================================================== */

(function () {
  const root = document.getElementById('record-root');
  if (!root || !window.getWorkBySlug) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || 'sable-line';
  const work = window.getWorkBySlug(slug);

  if (!work) {
    root.innerHTML = `
      <div class="record container">
        <p class="t-meta dim">RECORD NOT FOUND</p>
        <h1 class="record__title t-gothic">No record for "${slug}"</h1>
        <a class="record__back" href="index.html#archive">← Back to Archive</a>
      </div>
    `;
    document.title = 'Record not found — HOT.INX';
    return;
  }

  const category = (window.HIX_ARCHIVE_CATEGORIES || []).find(c => c.id === work.category);
  const artist = window.getArtist(work.artistId);
  const cover = window.getCoverImage(work);
  const details = window.getDetailImages(work);

  document.title = `${work.title} — HOT.INX Archive`;

  const metaRows = [
    ['Category', category ? category.label : work.category],
    ['Year', work.year],
    ['Medium', work.medium],
    ['Artist', artist ? artist.name : '—'],
    ['Accession', work.metadata.accession],
    ['Coordinates', work.metadata.coordinates],
    ['Edition', work.metadata.edition],
    ['Dimensions', work.metadata.dimensions],
    ['Sessions', work.metadata.sessionInfo],
  ].filter(([, v]) => v);

  root.innerHTML = `
    <div class="record container">
      <div class="record__head">
        <span class="t-meta dim">RECORD — ${work.metadata.accession || work.slug.toUpperCase()}</span>
        <div class="record__tags">
          <span class="record__status">${work.status}</span>
        </div>
      </div>

      <h1 class="record__title t-gothic">${work.title}</h1>

      <div class="record__byline">
        <span class="t-meta">${artist ? artist.name : 'Unattributed'}</span>
        <span class="t-meta dim">${work.year || ''}</span>
        <span class="t-meta dim">${work.medium}</span>
      </div>

      ${cover ? `
        <div class="record__cover" data-cursor="interactive" data-cursor-label="${work.title} — FULL VIEW">
          <img src="${cover.src}" alt="${cover.alt}" />
        </div>
      ` : ''}

      <div class="record__body">
        <div>
          <p class="record__description">${work.description}</p>

          ${details.length ? `
            <div class="record__gallery">
              ${details.map(img => `
                <img src="${img.src}" alt="${img.alt}" data-cursor="interactive" data-cursor-label="DETAIL" loading="lazy" />
              `).join('')}
            </div>
          ` : ''}

          <a class="record__back" href="index.html#archive" data-cursor="interactive">← Back to Archive</a>
        </div>

        <aside class="record__meta">
          ${metaRows.map(([k, v]) => `
            <div class="record__meta-row"><span class="k">${k}</span><span class="v">${v}</span></div>
          `).join('')}
          ${work.metadata.pressRef ? `
            <div class="record__press">Referenced in HOT.PRESS — ${work.metadata.pressRef.replace(/-/g, ' ')}</div>
          ` : ''}
        </aside>
      </div>
    </div>
  `;
})();
