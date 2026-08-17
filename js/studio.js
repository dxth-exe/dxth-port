/* ==========================================================================
   HOT.INX — STUDIO (Phase A)
   --------------------------------------------------------------------------
   Archive = what has been made. Studio = who is making it, and who
   exists within the HOT.INX network.

   Component seams in this file (Figma-component candidates):
     StudioHero      — statement hero over a flat architectural field
     EntityState     — tiny observable state: { previewId, selectedId }
     EntitySelector  — head + rail + connector + preview composition
     EntityCard      — one registry entry in the rail
     EntityPreview   — contextual panel emerging beneath the active card
     EntityMeta      — mono key/value block (shared preview sub-component)

   All content comes from content/entities.js. Nothing here duplicates
   archive work records — work counts read through getEntityWorks(),
   which queries the existing archive model by artistId.

   PHASE A ONLY: hover preview + selected state. No extended profile,
   no network graph. The state object below is the extension point —
   Phase B subscribes to the same state and renders the full profile.
   ========================================================================== */

(function () {
  const ENTITIES = window.getAllEntities ? window.getAllEntities() : [];
  if (!ENTITIES.length) return;

  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ------------------------------------------------------------------ */
  /* StudioHero                                                          */
  /* ------------------------------------------------------------------ */

  (function StudioHero() {
    const el = document.getElementById('studio-hero');
    if (!el) return;

    /* The editorial piece this statement belongs to — association is
       declared in content (HIX_PRESS.studioHeroIssue), not here. */
    const heroIssue = (window.HIX_PRESS && window.getIssueBySlug)
      ? window.getIssueBySlug(window.HIX_PRESS.studioHeroIssue)
      : null;

    el.innerHTML = `
      <div class="studio-hero__field" aria-hidden="true">
        <img class="studio-hero__img" src="assets/studio/studio-hero-threshold.jpg" alt="" />
        <div class="studio-hero__holo" aria-hidden="true"></div>
        <div class="studio-hero__light" aria-hidden="true"></div>
        <div class="studio-hero__scrim" aria-hidden="true"></div>
      </div>
      <div class="container studio-hero__content">
        <div class="studio-hero__meta-line">
          <span class="t-meta">03 / STUDIO</span>
          <span class="t-meta dim">ENTITY INDEX</span>
          <span class="t-meta dim">${(window.HIX_CONTENT && window.HIX_CONTENT.meta.location) || ''}</span>
        </div>
        <h1 class="studio-hero__statement">
          <span class="studio-hero__line">We are the</span>
          <span class="studio-hero__line">architects of</span>
          <span class="studio-hero__line studio-hero__line--gothic t-gothic">Permanence.</span>
        </h1>
        <p class="studio-hero__strap">A registry of the artists, makers &amp; studios building archives that outlive us.</p>
        ${heroIssue ? `
          <button class="studio-hero__cue" id="studio-preview-cue" type="button"
                  data-cursor="interactive" data-cursor-label="HOT.PRESS — PREVIEW"
                  aria-expanded="false" aria-controls="studio-press-card">
            PREVIEW HERE <span aria-hidden="true">→</span>
          </button>
        ` : `<span class="studio-hero__cue t-meta dim">SELECT AN ENTITY — BELOW</span>`}
      </div>

      ${heroIssue ? `
        <!-- Editorial preview (refinement pass, item 3) — the statement's
             article, entering from the right. Same publication-card
             language as the HOT.PRESS teaser (glass = interface); a
             preview entering the page, deliberately NOT a modal: no
             overlay, no focus trap, page stays live behind it. -->
        <aside class="studio-press-card" id="studio-press-card" aria-hidden="true">
          <div class="glass-window__head">
            <span class="t-meta dim">${heroIssue.kicker}</span>
            <span class="t-meta dim">${heroIssue.meta.edition}</span>
          </div>
          <h3 class="glass-window__title t-gothic">${heroIssue.title}</h3>
          <p class="glass-window__body">${heroIssue.standfirst}</p>
          <a class="glass-window__cta" href="press.html?slug=${heroIssue.slug}"
             data-cursor="interactive" data-cursor-label="HOT.PRESS — OPEN">
            Open Full Page <span aria-hidden="true">→</span>
          </a>
          ${heroIssue.presentation3d && heroIssue.presentation3d.status === 'upcoming' ? `
            <span class="studio-press-card__future t-meta dim" aria-disabled="true">
              VIEW IN 3D ISSUE — IN DEVELOPMENT
            </span>
          ` : ''}
        </aside>
      ` : ''}
    `;

    // Cursor-tracked light + holo tint — the same restrained field
    // interaction as the homepage cover, so Studio reads as the same
    // world. Interaction-gated; intensity lives in tokens.css.
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--lx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      el.style.setProperty('--ly', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    });

    /* -- preview card open/close --------------------------------------
       Statement → editorial context → publication. Toggle from the cue;
       Escape or a click outside dismisses. No overlay, no scroll lock. */
    const cue = document.getElementById('studio-preview-cue');
    const card = document.getElementById('studio-press-card');
    if (!cue || !card) return;

    function setOpen(open) {
      card.classList.toggle('is-open', open);
      card.setAttribute('aria-hidden', String(!open));
      cue.setAttribute('aria-expanded', String(open));
    }
    cue.addEventListener('click', () => setOpen(!card.classList.contains('is-open')));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (!card.classList.contains('is-open')) return;
      if (!card.contains(e.target) && !cue.contains(e.target)) setOpen(false);
    });
  })();

  /* ------------------------------------------------------------------ */
  /* EntityState — Phase B extension point                               */
  /* ------------------------------------------------------------------ */

  const EntityState = {
    previewId: null,   // transient (hover/focus)
    selectedId: null,  // committed (click) — Phase B reads this
    listeners: [],
    subscribe(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach(fn => fn(this)); },
    setPreview(id) {
      if (this.previewId === id) return;
      this.previewId = id; this.emit();
    },
    select(id) {
      this.selectedId = (this.selectedId === id && !isTouch) ? this.selectedId : id;
      this.previewId = id;
      this.emit();
    },
    /* The entity the preview should currently show. */
    activeId() { return this.previewId || this.selectedId || ENTITIES[0].id; },
  };
  window.HIX_STUDIO_STATE = EntityState; // exposed for Phase B

  /* ------------------------------------------------------------------ */
  /* EntityCard                                                          */
  /* ------------------------------------------------------------------ */

  function EntityCard(entity) {
    return `
      <button class="entity-card" type="button"
              data-entity="${entity.id}"
              data-cursor="interactive"
              data-cursor-label="${entity.name.toUpperCase()} — SELECT"
              aria-pressed="false">
        <span class="entity-card__sheen" aria-hidden="true"></span>
        <img class="entity-card__img" src="${entity.image.src}" alt="${entity.image.alt}" loading="lazy" />
        <span class="entity-card__num t-meta">${entity.num}</span>
        <span class="entity-card__kind t-meta dim">${entity.kind.toUpperCase()}</span>
        <span class="entity-card__id">
          <span class="entity-card__name">${entity.name}</span>
          <span class="entity-card__role t-meta dim">${entity.role.toUpperCase()}</span>
        </span>
        <span class="entity-card__selected-tag t-meta" aria-hidden="true">SELECTED</span>
      </button>
    `;
  }

  /* ------------------------------------------------------------------ */
  /* EntityMeta — mono key/value block                                   */
  /* ------------------------------------------------------------------ */

  function EntityMeta(entity) {
    const works = window.getEntityWorks ? window.getEntityWorks(entity.id) : [];
    const rows = [
      ['Identity', entity.name],
      ['Role', entity.role],
      ['Location', entity.location],
      ['Active since', entity.activeSince],
      ['Affiliation', entity.affiliation],
      ['Status', entity.status],
      ['Archived works', works.length ? String(works.length).padStart(2, '0') : '—'],
    ].filter(([, v]) => v);
    return `
      <div class="entity-meta">
        ${rows.map(([k, v]) => `
          <div class="entity-meta__row"><span class="k">${k}</span><span class="v">${v}</span></div>
        `).join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------ */
  /* EntityPreview                                                       */
  /* ------------------------------------------------------------------ */

  function EntityPreview(entity, state) {
    const isSelected = state.selectedId === entity.id;
    return `
      <div class="entity-preview__grid">
        <div class="entity-preview__portrait">
          <img src="${entity.image.src}" alt="${entity.image.alt}" />
          <span class="t-meta dim">${entity.num} // ${entity.name.toUpperCase()}</span>
        </div>
        <div class="entity-preview__main">
          <h3 class="entity-preview__name t-gothic">${entity.name.toLowerCase()}</h3>
          <span class="entity-preview__role t-meta">${entity.role.toUpperCase()}</span>
          <div class="entity-preview__disciplines">
            ${entity.disciplines.map(dsc => `<span>${dsc.toUpperCase()}</span>`).join('')}
          </div>
          <p class="entity-preview__practice">${entity.practice}</p>
        </div>
        <div class="entity-preview__aside">
          ${EntityMeta(entity)}
          <button class="entity-preview__enter" type="button"
                  data-enter="${entity.id}" data-cursor="interactive"
                  ${isSelected ? 'data-selected="true"' : ''}>
            ${isSelected ? 'PROFILE SELECTED' : 'ENTER PROFILE'} <span aria-hidden="true">→</span>
          </button>
          <span class="t-meta dim entity-preview__phase-note">FULL PROFILE — PHASE B</span>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------ */
  /* EntitySelector — composition + behavior                             */
  /* ------------------------------------------------------------------ */

  (function EntitySelector() {
    const root = document.getElementById('entity-selector');
    if (!root) return;

    root.innerHTML = `
      <div class="entity-selector__head">
        <div>
          <span class="t-meta dim">03 / STUDIO — REGISTRY</span>
          <h2 class="entity-selector__title t-gothic">Select an Entity</h2>
        </div>
        <span class="t-meta dim">${String(ENTITIES.length).padStart(2, '0')} ENTITIES — ${isTouch ? 'SWIPE, TAP TO SELECT' : 'HOVER TO PREVIEW, CLICK TO SELECT'}</span>
      </div>
      <div class="entity-rail" id="entity-rail" role="group" aria-label="Entity registry">
        ${ENTITIES.map(EntityCard).join('')}
      </div>
      <div class="entity-connector" id="entity-connector" aria-hidden="true"></div>
      <div class="entity-preview" id="entity-preview" aria-live="polite"></div>
    `;

    const rail = document.getElementById('entity-rail');
    const connector = document.getElementById('entity-connector');
    const preview = document.getElementById('entity-preview');
    const cards = Array.from(rail.querySelectorAll('.entity-card'));

    /* -- render pass, driven only by state ---------------------------- */
    let renderedId = null;
    function render(state) {
      const id = state.activeId();
      const entity = window.getEntity(id);
      if (!entity) return;

      cards.forEach(card => {
        const cardId = card.getAttribute('data-entity');
        card.classList.toggle('is-active', cardId === id);
        card.classList.toggle('is-selected', cardId === state.selectedId);
        card.setAttribute('aria-pressed', String(cardId === state.selectedId));
      });

      moveConnector(id);

      if (renderedId !== id) {
        renderedId = id;
        // brief re-entrance so the panel reads as information emerging,
        // not a modal swap — durations from tokens, reduced-motion safe.
        preview.classList.remove('is-in');
        preview.innerHTML = EntityPreview(entity, EntityState);
        bindEnter(preview);
        requestAnimationFrame(() => requestAnimationFrame(() => preview.classList.add('is-in')));
      } else {
        // same entity, selection may have changed — refresh action label
        preview.innerHTML = EntityPreview(entity, EntityState);
        bindEnter(preview);
        preview.classList.add('is-in');
      }
    }
    EntityState.subscribe(render);

    /* -- chrome connector tracks the active card ---------------------- */
    function moveConnector(id) {
      const card = cards.find(c => c.getAttribute('data-entity') === id);
      if (!card) return;
      const railRect = rail.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const x = cardRect.left - railRect.left + cardRect.width / 2;
      connector.style.setProperty('--connector-x', `${x}px`);
    }
    window.addEventListener('resize', () => moveConnector(EntityState.activeId()));
    rail.addEventListener('scroll', () => moveConnector(EntityState.activeId()), { passive: true });

    /* -- interactions -------------------------------------------------- */
    cards.forEach(card => {
      const id = card.getAttribute('data-entity');

      if (!isTouch) {
        card.addEventListener('mouseenter', () => EntityState.setPreview(id));
        card.addEventListener('focus', () => EntityState.setPreview(id));
        // holo sheen tracks the real cursor within the card — same
        // interaction-only accent as the homepage index rows.
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--sheen-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
          card.style.setProperty('--sheen-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
        });
      }

      card.addEventListener('click', () => EntityState.select(id));
    });

    if (!isTouch) {
      // leaving the rail returns the preview to the committed selection
      rail.addEventListener('mouseleave', () => EntityState.setPreview(EntityState.selectedId));
    }

    function bindEnter(scope) {
      const btn = scope.querySelector('[data-enter]');
      if (!btn) return;
      // Phase A: entering commits the selection. Phase B replaces this
      // handler with navigation into the extended profile.
      btn.addEventListener('click', () => EntityState.select(btn.getAttribute('data-enter')));
    }

    /* -- selection framing (items 3→4, refined) ------------------------
       On SELECT (click/tap — never on hover), reposition the page just
       enough that the preview panel becomes the visual focus while the
       selected card remains understandable above it. Editorial
       reframing, not an anchor jump: native scrollTo, browser-standard
       smoothing, no easing of our own. Refinement: a panel that is
       technically visible but sitting too LOW in the viewport (top
       beyond ~55% of the height) now also reframes. Reduced-motion
       jumps without smoothing. */
    function frameSelection() {
      const rect = preview.getBoundingClientRect();
      const vh = window.innerHeight;
      const margin = Math.min(40, vh * 0.05);
      const comfortable =
        rect.top >= vh * 0.16 &&
        rect.top <= vh * 0.55 &&
        rect.bottom <= vh - margin;
      if (comfortable) return;
      // place the panel's top low enough to keep the selected card in
      // view above it, but high enough that the panel fits fully.
      const desiredTop = Math.max(
        Math.min(vh * 0.38, vh - rect.height - margin),
        vh * 0.12
      );
      const target = Math.max(0, window.scrollY + rect.top - desiredTop);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    }

    rail.addEventListener('click', (e) => {
      if (e.target.closest('.entity-card')) {
        // after the click handler above has committed the selection and
        // the panel has re-rendered in the same tick
        requestAnimationFrame(frameSelection);
      }
    });

    /* -- initial paint: first entity previewed, nothing selected ------- */
    render(EntityState);
  })();
})();
