/* ==========================================================================
   HOT.INX — CURSOR COMPONENT
   Isolated so the placeholder sigil SVG can be swapped for real HOT.INX
   sigils later without touching the interaction/state logic below.
   States: default, interactive, artwork (+label), dragging, stamping.
   Touch devices: no simulated cursor — see initTapBlips().

   PASS 4: state detection moved from load-time element binding to
   EVENT DELEGATION, so dynamically re-rendered content (the filterable
   archive grid, the studio preview panel) gets identical cursor
   behavior with no re-binding. Visual behavior is unchanged.
   ========================================================================== */

(function () {
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  if (isTouch) {
    document.body.classList.add('has-native-cursor');
    initTapBlips();
    return;
  }

  const cursor = document.createElement('div');
  cursor.className = 'hix-cursor';
  cursor.innerHTML = `
    <span class="hix-cursor__ring" aria-hidden="true"></span>
    <svg viewBox="0 0 22 22" xmlns="http://www.w3.org/2000/svg">
      <!-- PLACEHOLDER SIGIL — swap this <g> for the real HOT.INX mark.
           Structure (contents of .hix-cursor svg) is the only thing that
           needs to change; all state classes/transitions stay the same. -->
      <g class="hix-cursor__mark">
        <circle cx="11" cy="11" r="7" />
        <line x1="11" y1="1" x2="11" y2="4" />
        <line x1="11" y1="18" x2="11" y2="21" />
        <line x1="1" y1="11" x2="4" y2="11" />
        <line x1="18" y1="11" x2="21" y2="11" />
      </g>
    </svg>
    <span class="hix-cursor__label"></span>
  `;
  document.body.appendChild(cursor);
  const label = cursor.querySelector('.hix-cursor__label');

  let x = window.innerWidth / 2, y = window.innerHeight / 2;
  let tx = x, ty = y;
  let dragStartAngle = 0;
  let isDown = false;

  document.addEventListener('mousemove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!cursor.classList.contains('is-visible')) cursor.classList.add('is-visible');
  });

  document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('mouseenter', () => cursor.classList.add('is-visible'));

  // Slight easing/lag for a tactile, instrument-like feel rather than 1:1 snap
  function raf() {
    x += (tx - x) * 0.22;
    y += (ty - y) * 0.22;
    cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Interactive + artwork states — delegated: recomputed on every
  // element entry, so re-rendered content behaves identically.
  document.addEventListener('mouseover', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    const inter = t.closest('a, button, .piece, .index-row, [data-cursor="interactive"]');
    cursor.classList.toggle('is-interactive', !!inter);
    const labeled = t.closest('[data-cursor-label]');
    if (labeled) {
      cursor.classList.add('is-artwork');
      label.textContent = labeled.getAttribute('data-cursor-label');
    } else {
      cursor.classList.remove('is-artwork');
    }
  });

  // Draggable-feeling elements: subtle rotation while pointer is down + moving
  document.addEventListener('mousedown', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (t && t.closest('[data-cursor-drag]')) {
      isDown = true;
      dragStartAngle = 0;
      cursor.classList.add('is-dragging');
    }
  });
  document.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    dragStartAngle += (e.movementX || 0) * 0.6;
    cursor.style.setProperty('--drag-rotate', `${dragStartAngle}deg`);
    cursor.querySelector('svg').style.transform = `rotate(${dragStartAngle}deg)`;
  });
  document.addEventListener('mouseup', () => {
    isDown = false;
    cursor.classList.remove('is-dragging');
    cursor.querySelector('svg').style.transform = '';
  });

  // Click: extremely brief ink/stamp weight response — one pulse, no loop
  document.addEventListener('mousedown', () => {
    cursor.classList.add('is-stamping');
  });
  document.addEventListener('mouseup', () => {
    setTimeout(() => cursor.classList.remove('is-stamping'), 220);
  });
})();

function initTapBlips() {
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (!t) return;
    const blip = document.createElement('div');
    blip.className = 'hix-tap-blip';
    blip.style.left = t.clientX + 'px';
    blip.style.top = t.clientY + 'px';
    document.body.appendChild(blip);
    setTimeout(() => blip.remove(), 450);
  }, { passive: true });
}
