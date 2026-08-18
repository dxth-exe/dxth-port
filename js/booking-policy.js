/* ==========================================================================
   HOT.INX — SHARED BOOKING POLICY (cancellation / rescheduling)
   --------------------------------------------------------------------------
   ONE renderer for the cancellation/rescheduling policy block, mounted
   on both bookings.html and the homepage (below the Artist/booking
   section). Wording is untouched — sourced entirely from the existing
   content/booking.js HIX_BOOKING.policies object; nothing is rewritten
   or duplicated, only rendered in a second location.

   window.mountBookingPolicy(hostEl)
   ========================================================================== */

window.mountBookingPolicy = function mountBookingPolicy(hostEl) {
  const CFG = window.HIX_BOOKING;
  if (!hostEl || !CFG) return;

  hostEl.innerHTML = `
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
  `;
};
