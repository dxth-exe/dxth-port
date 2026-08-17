/* ==========================================================================
   HOT.INX — BOOKINGS (UI orchestration)
   --------------------------------------------------------------------------
   Artist discovery → service selection → project intake → review →
   submit → archival status record. Also the working About/Trust page:
   the artists, the process, the space — editorial and restrained.

   Separation of concerns:
     content/entities.js  — artist identity + booking capability
     content/booking.js   — shared config, states, policies, copy
     js/booking-state.js  — lifecycle store + MOCK persistence + backend
                            adapter boundaries
     this file            — presentation/orchestration only

   Reused wholesale: entity-card system (studio.css classes), nav,
   cursor, tokens, archive model (selected-work strip), material
   grammar (flat archival panels; glass reserved for interface).
   ========================================================================== */

(function () {
  const root = document.getElementById('bookings-root');
  const CFG = window.HIX_BOOKING;
  const STORE = window.HIX_BOOKING_STORE;
  if (!root || !CFG || !STORE || !window.getAllEntities) return;

  const C = CFG.copy;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  /* ---- draft (client-side intake state; references stay metadata) ---- */
  let draft = null;
  function newDraft(prefill) {
    draft = Object.assign({
      step: 1,
      artistId: null, type: null, sameDay: false,
      client: { name: '', email: '', contact: 'email' },
      project: { description: '', placement: '', size: '', colour: '', existingWork: '', notes: '', references: [] },
      location: { kind: null, locationId: null, address: '' },
      extras: { aftercareInterest: false, numbingInterest: false },
      projectId: null, continuedFrom: null,
    }, prefill || {});
  }
  newDraft();

  /* ================================================================== */
  /* PAGE COMPOSITION                                                    */
  /* ================================================================== */

  root.innerHTML = `
    <section class="bk-opening container">
      <div class="bk-opening__meta">
        <span class="t-meta dim">${C.kicker}</span>
        <span class="t-meta dim">ARTIST-REVIEWED — NO ACCOUNT REQUIRED</span>
      </div>
      <h1 class="bk-opening__statement t-gothic">Bookings</h1>
      <p class="bk-opening__lede">${C.statement}</p>
      <p class="bk-opening__strap t-meta dim">${C.strap.toUpperCase()}</p>
    </section>

    <section class="bk-how container" aria-label="How it works">
      ${C.howItWorks.map(s => `
        <div class="bk-how__step">
          <span class="t-meta dim">${s.num}</span>
          <span class="bk-how__title">${s.title}</span>
          <p class="bk-how__text">${s.text}</p>
        </div>
      `).join('')}
    </section>

    <section class="bk-flow container" id="bk-flow"></section>

    <section class="bk-session container" id="bk-session"></section>

    <section class="bk-work container" id="bk-work" aria-label="Selected work"></section>

    <section class="bk-trust container" aria-label="Studio notes">
      <div class="bk-trust__head">
        <span class="t-meta dim">STUDIO NOTES</span>
      </div>
      <div class="bk-trust__grid">
        ${C.trust.map(t => `
          <div class="bk-trust__item">
            <span class="t-meta dim">${t.k.toUpperCase()}</span>
            <p>${t.v}</p>
          </div>
        `).join('')}
      </div>
      <div class="bk-policy">
        <div class="bk-policy__head">
          <span class="t-meta dim">CANCELLATION &amp; RESCHEDULING</span>
          <span class="bk-policy__tag t-meta">${CFG.policies.status}</span>
        </div>
        <p class="bk-policy__note t-meta dim">${CFG.policies.note.toUpperCase()}</p>
        <div class="bk-policy__cols">
          <div>
            <span class="t-meta dim">CANCELLATION — DIRECTION</span>
            ${CFG.policies.cancellation.map(l => `<p>${l}</p>`).join('')}
          </div>
          <div>
            <span class="t-meta dim">RESCHEDULING — DIRECTION</span>
            ${CFG.policies.rescheduling.map(l => `<p>${l}</p>`).join('')}
            <p>${CFG.policies.artistCancellation}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="bk-news container" id="bk-news" aria-label="Newsletter"></section>

    <section class="bk-final container">
      <button class="bk-final__cta" id="bk-final-cta" type="button" data-cursor="interactive">
        ${C.finalCta.toUpperCase()} <span aria-hidden="true">↑</span>
      </button>
    </section>
  `;

  /* ================================================================== */
  /* SELECTED WORK — credibility through the archive (no duplication)    */
  /* ================================================================== */

  (function SelectedWork() {
    const el = document.getElementById('bk-work');
    const works = (window.getAllWork ? window.getAllWork() : []).slice(0, 3);
    if (!works.length) { el.remove(); return; }
    el.innerHTML = `
      <div class="bk-work__head">
        <span class="t-meta dim">FROM THE ARCHIVE</span>
        <a class="t-meta dim" href="index.html#archive" data-cursor="interactive">VIEW ARCHIVE →</a>
      </div>
      <div class="bk-work__row">
        ${works.map(w => {
          const cv = window.getCoverImage(w);
          return cv ? `
            <a class="bk-work__item" href="record.html?slug=${w.slug}"
               data-cursor="interactive" data-cursor-label="${w.title.toUpperCase()} — VIEW RECORD">
              <img src="${cv.src}" alt="${cv.alt}" loading="lazy" />
              <span class="t-meta dim">${w.metadata.accession || ''} — ${w.title}</span>
            </a>` : '';
        }).join('')}
      </div>
    `;
  })();

  /* ================================================================== */
  /* NEWSLETTER — optional, separate from booking, honestly mocked       */
  /* ================================================================== */

  (function Newsletter() {
    const el = document.getElementById('bk-news');
    el.innerHTML = `
      <div class="bk-news__panel">
        <div>
          <h2 class="bk-news__title t-gothic">${C.newsletter.title}</h2>
          <div class="bk-news__lines">
            ${C.newsletter.lines.map(l => `<span class="t-meta dim">${l.toUpperCase()}</span>`).join('')}
          </div>
          <p class="t-meta dim bk-news__note">${C.newsletter.note.toUpperCase()}</p>
        </div>
        <div class="bk-news__form">
          <label class="t-meta dim" for="bk-news-email">EMAIL</label>
          <input id="bk-news-email" type="email" placeholder="you@example.com" autocomplete="email" />
          <button class="bk-btn" id="bk-news-sub" type="button" data-cursor="interactive">SUBSCRIBE</button>
          <span class="t-meta dim" id="bk-news-status"></span>
        </div>
      </div>
    `;
    document.getElementById('bk-news-sub').addEventListener('click', () => {
      const v = document.getElementById('bk-news-email').value.trim();
      const out = document.getElementById('bk-news-status');
      if (!v || !v.includes('@')) { out.textContent = 'ENTER A VALID EMAIL'; return; }
      // MOCK: no newsletter backend exists yet — say so, store nothing remote.
      out.textContent = 'NOTED — NEWSLETTER BACKEND PENDING';
    });
  })();

  document.getElementById('bk-final-cta').addEventListener('click', () => {
    document.getElementById('bk-flow').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  });

  /* ================================================================== */
  /* PROGRESSIVE INTAKE FLOW                                             */
  /* ================================================================== */

  function stepHead(num, title, hint) {
    return `
      <div class="bk-step__head">
        <span class="t-meta">${num} / ${title.toUpperCase()}</span>
        ${hint ? `<span class="t-meta dim">${hint.toUpperCase()}</span>` : ''}
      </div>`;
  }

  function field(label, inner) {
    return `<div class="bk-field"><span class="t-meta dim">${label.toUpperCase()}</span>${inner}</div>`;
  }

  /* ---- 01 / ARTIST — entity cards, shared with Studio ---------------- */
  function ArtistCard(entity) {
    const b = entity.booking;
    const unavailable = !b;
    const cSlots = b ? STORE.slotsAvailable(entity, 'consultation') : 0;
    const kSlots = b ? STORE.slotsAvailable(entity, 'commission') : 0;
    const sameDay = b && b.sameDay && b.sameDay.available ? b.sameDay : null;
    return `
      <button class="entity-card bk-artist ${unavailable ? 'is-unavailable' : ''}" type="button"
              data-artist="${entity.id}" ${unavailable ? 'disabled' : ''}
              ${!unavailable ? `data-cursor="interactive" data-cursor-label="${entity.name.toUpperCase()} — SELECT"` : ''}
              aria-pressed="false">
        <span class="entity-card__sheen" aria-hidden="true"></span>
        <img class="entity-card__img" src="${entity.image.src}" alt="${entity.image.alt}" loading="lazy" />
        <span class="entity-card__num t-meta">${entity.num}</span>
        <span class="entity-card__kind t-meta dim">${entity.kind.toUpperCase()}</span>
        ${sameDay ? `
          <span class="bk-artist__sameday">
            <span class="t-meta">◎ ${sameDay.label.toUpperCase()} — TODAY</span>
            <span class="bk-artist__sameday-cta t-meta" data-sameday="${entity.id}" data-cursor="interactive">REQUEST OPENING →</span>
          </span>` : ''}
        <span class="entity-card__id">
          <span class="entity-card__name">${entity.name}</span>
          <span class="entity-card__role t-meta dim">${entity.role.toUpperCase()}</span>
          ${b ? `
            <span class="bk-artist__slots t-meta dim">${pad2(cSlots)} CONSULTATIONS — ${pad2(kSlots)} COMMISSION</span>
          ` : `<span class="bk-artist__slots t-meta dim">REQUESTS — TBD</span>`}
        </span>
        <span class="entity-card__selected-tag t-meta" aria-hidden="true">SELECTED</span>
      </button>
    `;
  }

  /* ---- steps 02–07 ---------------------------------------------------- */

  function Step02(artist) {
    const b = artist.booking;
    const cSlots = STORE.slotsAvailable(artist, 'consultation');
    const kSlots = STORE.slotsAvailable(artist, 'commission');
    const commissionTitle = draft.sameDay ? 'Same-day commission' : C.commission.title;
    return `
      ${stepHead('02', 'Request', `ARTIST — ${artist.name}`)}
      ${draft.sameDay ? `<p class="bk-urgent t-meta">SAME-DAY REQUEST — READ FIRST BY THE ARTIST, BUT ACCEPTANCE IS NOT GUARANTEED.</p>` : ''}
      <div class="bk-options">
        ${b.consultation.available ? `
          <button class="bk-option ${draft.type === 'consultation' ? 'is-selected' : ''}" type="button"
                  data-type="consultation" ${!cSlots ? 'disabled' : ''} data-cursor="interactive">
            <span class="bk-option__head">
              <span class="bk-option__title">${C.consultation.title}</span>
              <span class="bk-option__tag">${C.consultation.tag}</span>
            </span>
            ${C.consultation.lines.map(l => `<p>${l}</p>`).join('')}
            <span class="t-meta dim">${pad2(cSlots)} ACTIVE OPENINGS — RESPONSE WITHIN ${b.consultation.responseTargetHours} HOURS</span>
          </button>` : ''}
        ${b.commission.available ? `
          <button class="bk-option ${draft.type === 'commission' ? 'is-selected' : ''}" type="button"
                  data-type="commission" ${!kSlots ? 'disabled' : ''} data-cursor="interactive">
            <span class="bk-option__head">
              <span class="bk-option__title">${commissionTitle}</span>
              <span class="bk-option__tag">${C.commission.tag}</span>
            </span>
            ${C.commission.lines.map(l => `<p>${l}</p>`).join('')}
            <span class="t-meta dim">${pad2(kSlots)} ACTIVE OPENING${kSlots === 1 ? '' : 'S'} — PRICE DETERMINED AFTER REVIEW</span>
          </button>` : ''}
      </div>
    `;
  }

  function Step03() {
    const refs = draft.project.references;
    return `
      ${stepHead('03', 'Project', 'DESCRIBE THE IDEA')}
      ${draft.continuedFrom ? `<p class="bk-continuity t-meta">CONTINUING PROJECT ${draft.projectId} — CONSULTATION CONTEXT RETAINED.</p>` : ''}
      ${field('Description / concept', `<textarea id="bk-desc" rows="5" placeholder="What is the piece? What should it carry?">${esc(draft.project.description)}</textarea>`)}
      ${field('References', `
        <div class="bk-upload" id="bk-upload" data-cursor="interactive">
          <input type="file" id="bk-refs" multiple accept="image/*" />
          <span class="t-meta dim">ADD REFERENCE IMAGES — MULTIPLE ALLOWED</span>
          <span class="t-meta dim">STAGED LOCALLY — STORAGE BACKEND PENDING</span>
        </div>
        <div class="bk-upload__list" id="bk-refs-list">
          ${refs.map(r => `<span class="t-meta dim">◈ ${esc(r.name)}</span>`).join('')}
        </div>
      `)}
      ${field('Additional notes', `<textarea id="bk-notes" rows="2" placeholder="Anything else the artist should know.">${esc(draft.project.notes)}</textarea>`)}
    `;
  }

  function Step04() {
    return `
      ${stepHead('04', 'Position', 'PLACEMENT / SIZE / COLOUR')}
      <div class="bk-grid2">
        ${field('Placement / positioning', `<input id="bk-place" type="text" placeholder="e.g. left forearm, outer" value="${esc(draft.project.placement)}" />`)}
        ${field('Approximate size', `<input id="bk-size" type="text" placeholder="e.g. 18 × 24 cm" value="${esc(draft.project.size)}" />`)}
      </div>
      ${field('Colour preference', `
        <div class="bk-radios" id="bk-colour">
          ${['Blackwork', 'Colour', 'Undecided'].map(cOpt => `
            <label class="bk-radio"><input type="radio" name="bk-colour" value="${cOpt}" ${draft.project.colour === cOpt ? 'checked' : ''}/> <span>${cOpt.toUpperCase()}</span></label>
          `).join('')}
        </div>`)}
      ${field('Existing work considerations', `<textarea id="bk-existing" rows="2" placeholder="Cover-ups, nearby pieces, scarring — anything in the area.">${esc(draft.project.existingWork)}</textarea>`)}
    `;
  }

  function Step05(artist) {
    const b = artist.booking;
    const studios = window.getArtistStudioLocations(artist);
    const home = b.locations.home;
    return `
      ${stepHead('05', 'Location', 'WHERE THE WORK HAPPENS')}
      <div class="bk-options bk-options--loc">
        <button class="bk-option ${draft.location.kind === 'studio' ? 'is-selected' : ''}" type="button" data-loc="studio" data-cursor="interactive">
          <span class="bk-option__head"><span class="bk-option__title">Studio</span></span>
          <div class="bk-radios" data-stop>
            ${studios.map(l => `
              <label class="bk-radio"><input type="radio" name="bk-studio-loc" value="${l.id}" ${draft.location.locationId === l.id ? 'checked' : ''}/>
                <span>${l.name.toUpperCase()}<em class="t-meta dim"> — ${l.meta}</em></span></label>
            `).join('')}
          </div>
        </button>
        ${home && home.available ? `
          <button class="bk-option ${draft.location.kind === 'home' ? 'is-selected' : ''}" type="button" data-loc="home" data-cursor="interactive">
            <span class="bk-option__head"><span class="bk-option__title">Home service</span></span>
            <p>Within the artist's service area: ${home.serviceArea}.</p>
            <div data-stop>
              ${field('Service address', `<input id="bk-address" type="text" placeholder="Street, area" value="${esc(draft.location.address)}" />`)}
            </div>
          </button>` : ''}
      </div>
    `;
  }

  function Step06() {
    return `
      ${stepHead('06', 'Extras', 'INTEREST ONLY — NOT CONFIRMED PRODUCTS')}
      <div class="bk-checks">
        <label class="bk-check"><input type="checkbox" id="bk-aftercare" ${draft.extras.aftercareInterest ? 'checked' : ''}/>
          <span>I'M INTERESTED IN AN AFTERCARE PACKAGE</span></label>
        <label class="bk-check"><input type="checkbox" id="bk-numbing" ${draft.extras.numbingInterest ? 'checked' : ''}/>
          <span>I'M INTERESTED IN NUMBING OPTIONS, WHERE AVAILABLE</span></label>
      </div>
      <p class="t-meta dim">AVAILABILITY AND PRICE ARE CONFIRMED LATER — THE HOT.INX STORE REMAINS THE PLACE FOR PRODUCT PRICING.</p>
    `;
  }

  function Step07(artist) {
    const p = draft.project;
    const loc = draft.location.kind === 'home'
      ? `HOME SERVICE — ${esc(draft.location.address) || '—'}`
      : (window.getBookingLocation(draft.location.locationId) || {}).name || '—';
    const rows = [
      ['Artist', artist.name],
      ['Request', (draft.sameDay ? 'SAME-DAY ' : '') + (draft.type || '—').toUpperCase() + (draft.type === 'consultation' ? ' — FREE' : ' — PRICE AFTER ARTIST REVIEW')],
      ['Project', esc(p.description).slice(0, 90) || '—'],
      ['References', `${pad2(p.references.length)} STAGED`],
      ['Placement', esc(p.placement) || '—'],
      ['Size', esc(p.size) || '—'],
      ['Colour', p.colour || '—'],
      ['Location', loc],
      ['Extras', [p && draft.extras.aftercareInterest ? 'AFTERCARE' : null, draft.extras.numbingInterest ? 'NUMBING' : null].filter(Boolean).join(' / ') || '—'],
    ];
    return `
      ${stepHead('07', 'Review', 'FOR THE RECORD')}
      <div class="bk-review">
        <div class="entity-meta">
          ${rows.map(([k, v]) => `<div class="entity-meta__row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('')}
        </div>
        <div class="bk-review__client">
          ${field('Name', `<input id="bk-name" type="text" autocomplete="name" value="${esc(draft.client.name)}" />`)}
          ${field('Email', `<input id="bk-email" type="email" autocomplete="email" value="${esc(draft.client.email)}" />`)}
          ${field('Preferred contact', `
            <div class="bk-radios" id="bk-contact">
              ${['email', 'phone', 'whatsapp'].map(m => `
                <label class="bk-radio"><input type="radio" name="bk-contact" value="${m}" ${draft.client.contact === m ? 'checked' : ''}/> <span>${m.toUpperCase()}</span></label>
              `).join('')}
            </div>`)}
          <p class="t-meta dim">NO ACCOUNT REQUIRED. UP TO ${CFG.clientLimits.maxRequestsPerMonth} REQUESTS PER CLIENT PER MONTH (STUDIO RULE).</p>
          <button class="bk-btn bk-btn--primary" id="bk-submit" type="button" data-cursor="interactive">SUBMIT REQUEST →</button>
          <span class="t-meta dim" id="bk-submit-err"></span>
        </div>
      </div>
    `;
  }

  /* ---- flow renderer --------------------------------------------------- */

  function renderFlow() {
    const artist = draft.artistId ? window.getEntity(draft.artistId) : null;
    const entities = window.getAllEntities();

    const steps = [];
    steps.push(`
      <div class="bk-step" data-step="1">
        ${stepHead('01', 'Artist', isTouch ? 'SWIPE — TAP TO SELECT' : 'SELECT AN ARTIST')}
        <div class="entity-rail bk-rail" id="bk-rail">
          ${entities.map(ArtistCard).join('')}
        </div>
      </div>
    `);
    if (draft.step >= 2 && artist) steps.push(`<div class="bk-step" data-step="2">${Step02(artist)}</div>`);
    if (draft.step >= 3 && artist) steps.push(`<div class="bk-step" data-step="3">${Step03()}${nav(3)}</div>`);
    if (draft.step >= 4 && artist) steps.push(`<div class="bk-step" data-step="4">${Step04()}${nav(4)}</div>`);
    if (draft.step >= 5 && artist) steps.push(`<div class="bk-step" data-step="5">${Step05(artist)}${nav(5)}</div>`);
    if (draft.step >= 6 && artist) steps.push(`<div class="bk-step" data-step="6">${Step06()}${nav(6)}</div>`);
    if (draft.step >= 7 && artist) steps.push(`<div class="bk-step" data-step="7">${Step07(artist)}</div>`);

    document.getElementById('bk-flow').innerHTML = steps.join('');
    bindFlow();
    renderSession();
  }

  function nav(step) {
    return `<div class="bk-step__nav"><button class="bk-btn" data-continue="${step}" type="button" data-cursor="interactive">CONTINUE ↓</button></div>`;
  }

  function focusStep(n) {
    const el = document.querySelector(`.bk-step[data-step="${n}"]`);
    if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }

  function collect() {
    const v = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : undefined; };
    if (v('bk-desc') !== undefined) draft.project.description = v('bk-desc');
    if (v('bk-notes') !== undefined) draft.project.notes = v('bk-notes');
    if (v('bk-place') !== undefined) draft.project.placement = v('bk-place');
    if (v('bk-size') !== undefined) draft.project.size = v('bk-size');
    if (v('bk-existing') !== undefined) draft.project.existingWork = v('bk-existing');
    if (v('bk-address') !== undefined) draft.location.address = v('bk-address');
    if (v('bk-name') !== undefined) draft.client.name = v('bk-name');
    if (v('bk-email') !== undefined) draft.client.email = v('bk-email');
    const colour = document.querySelector('input[name="bk-colour"]:checked');
    if (colour) draft.project.colour = colour.value;
    const studioLoc = document.querySelector('input[name="bk-studio-loc"]:checked');
    if (studioLoc) draft.location.locationId = studioLoc.value;
    const contact = document.querySelector('input[name="bk-contact"]:checked');
    if (contact) draft.client.contact = contact.value;
    const ac = document.getElementById('bk-aftercare');
    if (ac) draft.extras.aftercareInterest = ac.checked;
    const nm = document.getElementById('bk-numbing');
    if (nm) draft.extras.numbingInterest = nm.checked;
  }

  function bindFlow() {
    const flowEl = document.getElementById('bk-flow');

    /* artist rail — shared entity interaction language */
    flowEl.querySelectorAll('.bk-artist:not(.is-unavailable)').forEach(card => {
      if (!isTouch) {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--sheen-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
          card.style.setProperty('--sheen-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
        });
      }
      card.addEventListener('click', (e) => {
        const sd = e.target.closest('[data-sameday]');
        collect();
        draft.artistId = card.getAttribute('data-artist');
        draft.sameDay = !!sd;
        if (sd) draft.type = 'commission'; // same-day preselects commission
        if (draft.step < 2) draft.step = 2;
        renderFlow();
        requestAnimationFrame(() => focusStep(2));
      });
    });
    flowEl.querySelectorAll('.bk-artist').forEach(card => {
      card.classList.toggle('is-selected', card.getAttribute('data-artist') === draft.artistId);
      card.setAttribute('aria-pressed', String(card.getAttribute('data-artist') === draft.artistId));
    });

    /* request type */
    flowEl.querySelectorAll('.bk-option[data-type]').forEach(opt => {
      opt.addEventListener('click', () => {
        collect();
        draft.type = opt.getAttribute('data-type');
        if (draft.type === 'consultation') draft.sameDay = false;
        if (draft.step < 3) draft.step = 3;
        renderFlow();
        requestAnimationFrame(() => focusStep(3));
      });
    });

    /* location kind */
    flowEl.querySelectorAll('.bk-option[data-loc]').forEach(opt => {
      opt.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop]') && draft.location.kind === opt.getAttribute('data-loc')) {
          collect(); return; // interacting with inner fields of the active option
        }
        collect();
        draft.location.kind = opt.getAttribute('data-loc');
        if (draft.location.kind === 'studio' && !draft.location.locationId) {
          const first = window.getArtistStudioLocations(window.getEntity(draft.artistId))[0];
          draft.location.locationId = first ? first.id : null;
        }
        renderFlow();
        requestAnimationFrame(() => {
          const el = document.querySelector('.bk-step[data-step="5"]');
          if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' });
        });
      });
    });

    /* references — through the upload adapter, metadata only */
    const refs = document.getElementById('bk-refs');
    if (refs) refs.addEventListener('change', () => {
      const staged = window.HIX_BOOKING_BACKEND.uploadReferences(refs.files);
      draft.project.references = draft.project.references.concat(staged);
      document.getElementById('bk-refs-list').innerHTML =
        draft.project.references.map(r => `<span class="t-meta dim">◈ ${esc(r.name)}</span>`).join('');
    });

    /* continue buttons — minimal validation, gentle */
    flowEl.querySelectorAll('[data-continue]').forEach(btn => {
      btn.addEventListener('click', () => {
        const from = Number(btn.getAttribute('data-continue'));
        collect();
        if (from === 3 && !draft.project.description) {
          btn.insertAdjacentHTML('afterend', draft._descWarned ? '' : `<span class="t-meta dim bk-warn"> — A SHORT DESCRIPTION HELPS THE ARTIST</span>`);
          draft._descWarned = true;
        }
        if (from === 5 && draft.location.kind === null) draft.location.kind = 'studio';
        draft.step = Math.max(draft.step, from + 1);
        renderFlow();
        requestAnimationFrame(() => focusStep(from + 1));
      });
    });

    /* submit */
    const submit = document.getElementById('bk-submit');
    if (submit) submit.addEventListener('click', () => {
      collect();
      const err = document.getElementById('bk-submit-err');
      if (!draft.client.name || !draft.client.email.includes('@')) {
        err.textContent = 'NAME AND A VALID EMAIL ARE NEEDED FOR THE RECORD';
        return;
      }
      if (!draft.type) { err.textContent = 'CHOOSE CONSULTATION OR COMMISSION'; return; }
      const req = STORE.submit({
        artistId: draft.artistId, type: draft.type, sameDay: draft.sameDay,
        client: draft.client, project: draft.project,
        location: draft.location, extras: draft.extras,
        projectId: draft.projectId, continuedFrom: draft.continuedFrom,
      });
      newDraft();
      renderFlow();
      renderStatus(req.id, true);
    });
  }

  /* ================================================================== */
  /* STATUS EXPERIENCE — an archival record, not a thank-you note        */
  /* ================================================================== */

  function statusRecord(req) {
    const artist = window.getEntity(req.artistId);
    const stateLabel = (CFG.states[req.state] || req.state).toUpperCase();
    const target = artist.booking && artist.booking.consultation
      ? artist.booking.consultation.responseTargetHours : 24;
    const rows = [
      ['Status', stateLabel],
      ['Response target', req.state === 'UNDER_REVIEW' ? `${target} HOURS` : '—'],
      ['Project', esc(req.project.description).slice(0, 80) || '—'],
      ['References', pad2((req.project.references || []).length)],
      ['Request', req.id],
      ['Project ref', req.projectId],
      req.price ? ['Deposit', `${esc(req.price)} — PAY WITHIN ${req.paymentWindowHours.join('–')} HOURS`] : null,
      req.proposedTime ? ['Proposed time', esc(req.proposedTime)] : null,
    ].filter(Boolean);

    let actions = '';
    if (req.state === 'NEEDS_INFORMATION') {
      actions = `
        <div class="bk-status__action">
          <span class="t-meta dim">THE ARTIST NEEDS MORE INFORMATION</span>
          <textarea id="bk-more-info" rows="3" placeholder="Additional details, references, placement notes…"></textarea>
          <button class="bk-btn" data-act="provide" data-req="${req.id}" type="button" data-cursor="interactive">SEND — BACK TO REVIEW →</button>
        </div>`;
    } else if (req.state === 'AWAITING_DEPOSIT') {
      actions = `
        <div class="bk-status__action">
          <span class="t-meta dim">DEPOSIT REQUESTED — PAYMENT RUNS THROUGH SELAR ONCE INTEGRATED. NO PAYMENT IS PROCESSED IN THIS PROTOTYPE.</span>
          <span class="bk-status__pending t-meta">PAYMENT — PENDING INTEGRATION</span>
        </div>`;
    } else if (req.state === 'APPOINTMENT_PROPOSED') {
      actions = `
        <div class="bk-status__action bk-status__action--row">
          <button class="bk-btn bk-btn--primary" data-act="accept-time" data-req="${req.id}" type="button" data-cursor="interactive">ACCEPT TIME</button>
          <button class="bk-btn" data-act="another-time" data-req="${req.id}" type="button" data-cursor="interactive">REQUEST ANOTHER</button>
        </div>`;
    } else if (req.type === 'consultation' && ['ACCEPTED', 'UNDER_REVIEW', 'APPOINTMENT_CONFIRMED'].includes(req.state)) {
      actions = `
        <div class="bk-status__action">
          <button class="bk-btn" data-act="continue" data-req="${req.id}" type="button" data-cursor="interactive">CONTINUE AS COMMISSION →</button>
          <span class="t-meta dim">SAME PROJECT — CONSULTATION CONTEXT RETAINED</span>
        </div>`;
    }

    return `
      <div class="bk-status" id="bk-status">
        <div class="bk-status__head">
          <span class="t-meta">REQUEST / ${artist.name.toUpperCase()} / ${(req.sameDay ? 'SAME-DAY ' : '') + req.type.toUpperCase()}</span>
          <span class="t-meta dim">RECEIVED</span>
        </div>
        ${req.sameDay && req.state === 'UNDER_REVIEW' ? `<p class="bk-urgent t-meta">SAME-DAY REQUEST — READ WITH PRIORITY. ACCEPTANCE REMAINS THE ARTIST'S DECISION.</p>` : ''}
        <div class="entity-meta">
          ${rows.map(([k, v]) => `<div class="entity-meta__row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('')}
        </div>
        ${actions}
        <span class="t-meta dim bk-status__mock">MOCK STATE — THIS DEVICE, THIS SESSION ONLY. BACKEND PERSISTENCE PENDING.</span>
      </div>
    `;
  }

  function renderStatus(id, scroll) {
    const req = STORE.get(id);
    const host = document.getElementById('bk-session');
    if (!req || !host) return;
    host.innerHTML = statusRecord(req) + sessionList();
    bindStatus(host);
    if (scroll) host.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }

  function sessionList() {
    const all = STORE.list();
    if (!all.length) return '';
    return `
      <div class="bk-session__list">
        <span class="t-meta dim">REQUESTS — THIS SESSION (MOCK)</span>
        ${all.map(r => `
          <a class="bk-session__row" href="#" data-open="${r.id}" data-cursor="interactive">
            <span>${r.id} — ${(window.getEntity(r.artistId) || {}).name || ''} — ${r.type.toUpperCase()}</span>
            <span class="t-meta dim">${(CFG.states[r.state] || r.state).toUpperCase()}</span>
          </a>
        `).join('')}
      </div>`;
  }

  function renderSession() {
    const host = document.getElementById('bk-session');
    if (!host) return;
    if (!host.querySelector('.bk-status')) {
      host.innerHTML = sessionList();
      bindStatus(host);
    }
  }

  function bindStatus(host) {
    host.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', (e) => {
      e.preventDefault();
      renderStatus(a.getAttribute('data-open'), true);
    }));
    host.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-req');
      const act = btn.getAttribute('data-act');
      if (act === 'provide') {
        const t = document.getElementById('bk-more-info');
        STORE.provideInformation(id, t ? t.value.trim() : '');
      }
      if (act === 'accept-time') STORE.acceptAppointment(id);
      if (act === 'another-time') STORE.requestAnotherTime(id);
      if (act === 'continue') {
        const prefill = STORE.continueAsCommission(id);
        if (prefill) {
          newDraft(Object.assign({ step: 3 }, prefill));
          renderFlow();
          focusStep(3);
          return;
        }
      }
      renderStatus(id, false);
    }));
  }

  renderFlow();
})();
