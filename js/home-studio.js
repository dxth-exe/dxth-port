/* ==========================================================================
   HOT.INX — ARTIST / DXTR (curated profile + booking entry)
   --------------------------------------------------------------------------
   Immediately follows the hero. The Artist section IS the homepage's
   profile presentation — no separate profile-preview layer sits between
   this card and the booking form. BOOK A SESSION reveals the shared
   booking flow in place (js/booking-flow.js) with { skipProfile: true },
   which starts directly at request-type selection since this section
   has already established who DXTR is.

   EXPLORE THE INDEX scrolls to the homepage's Archive/Studio section
   (#archive, same page) — the deeper exploration of the artist's work.
   It does not navigate to bookings.html; that page remains available
   directly but is no longer promoted from this action (no dedicated
   full-profile CTA is introduced in its place — the archive itself is
   the "explore further" destination for now).

   Availability status (OPEN/CLOSED) is derived from the canonical
   entity data (content/entities.js: entity.booking.<x>.available) —
   the same toggle the booking system itself reads for capacity and
   eligibility. No numeric slot counts here, no separate data model.
   ========================================================================== */

(function () {
  const el = document.getElementById('dxtr-booking');
  const CFG = window.HIX_BOOKING;
  if (!el || !window.getEntity) return;

  const dxtr = window.getEntity('dxtr');
  if (!dxtr) return;

  const b = dxtr.booking || {};
  const hoursCompact = (CFG && CFG.hours && CFG.hours.compact) || '';

  const statusRow = (label, available) => `
    <span class="home-studio__status ${available ? 'is-open' : 'is-closed'}">
      ${label} — ${available ? 'OPEN' : 'CLOSED'}
    </span>`;

  el.innerHTML = `
    <div class="home-studio__head">
      <span class="t-meta dim">02 / ARTIST</span>
      <span class="t-meta dim">HOT.INX — PRIMARY PRACTICE</span>
    </div>
    <div class="home-studio__grid">
      <div class="home-studio__portrait">
        <img src="${dxtr.image.src}" alt="${dxtr.image.alt}" loading="lazy" />
      </div>
      <div class="home-studio__main">
        <h2 class="home-studio__name t-gothic">${dxtr.name.toLowerCase()}</h2>
        <span class="home-studio__role t-meta">${dxtr.role.toUpperCase()}</span>
        <p class="home-studio__practice">${dxtr.practice}</p>
        <div class="home-studio__meta">
          ${dxtr.disciplines.slice(0, 4).map(d => `<span>${d.toUpperCase()}</span>`).join('')}
        </div>

        <!-- Availability — OPEN/CLOSED only, derived from canonical
             entity.booking.*.available flags (data-driven, no numbers). -->
        <div class="home-studio__availability">
          ${statusRow('COMMISSIONS', !!(b.commission && b.commission.available))}
          ${statusRow('CONSULTATIONS', !!(b.consultation && b.consultation.available))}
          ${statusRow('SAME-DAY', !!(b.sameDay && b.sameDay.available))}
        </div>

        ${hoursCompact ? `<span class="home-studio__hours t-meta dim">${hoursCompact}</span>` : ''}

        <div class="home-studio__actions">
          <a class="home-studio__btn" id="home-studio-index" href="#archive" data-cursor="interactive">
            EXPLORE THE INDEX
          </a>
          <button class="home-studio__btn home-studio__btn--primary" id="home-studio-book" type="button" data-cursor="interactive">
            BOOK A SESSION <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
    <div class="home-studio__mount" id="home-studio-mount"></div>
  `;

  // BOOK A SESSION reveals the ONE shared booking implementation in
  // place — mounted lazily on first click, never re-mounted. skipProfile
  // suppresses the flow's own step-1 profile pane (this section already
  // is the profile) so the form starts directly at request type.
  const bookBtn = document.getElementById('home-studio-book');
  const mount = document.getElementById('home-studio-mount');
  let mounted = false;
  bookBtn.addEventListener('click', () => {
    if (!mounted && window.mountBookingFlow) {
      window.mountBookingFlow(mount, { bare: true, skipProfile: true });
      mounted = true;
      mount.classList.add('is-open');
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    mount.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });
})();
