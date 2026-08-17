/* ==========================================================================
   HOT.INX — HERO INSTRUMENT (Phase A pass 4, item 5)
   One restrained animated graphic: a slow survey/radial system drawn on
   a canvas inside the homepage hero field, under the scrim, above the
   artwork. An archival instrument that happens to be alive — not a
   decoration layer.

   Discipline:
   — single lightweight canvas, plain 2D API, no libraries
   — extremely slow motion (sweep ≈ 48s/rev, tick ring ≈ 140s/rev)
   — very low ink (element opacity ~0.08 under the scrim)
   — prefers-reduced-motion → one static frame, no animation loop
   — IntersectionObserver pauses the loop when the hero leaves view
   — pauses automatically with the tab (requestAnimationFrame)
   ========================================================================== */

(function () {
  const field = document.getElementById('cover-field');
  if (!field) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'cover__instrument';
  canvas.setAttribute('aria-hidden', 'true');
  field.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const INK = '236, 231, 220';
  let w = 0, h = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = field.clientWidth; h = field.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.68, cy = h * 0.42;
    const R = Math.min(w, h) * 0.52;

    ctx.strokeStyle = `rgba(${INK}, 0.5)`;
    ctx.lineWidth = 1;

    // concentric survey arcs
    for (let i = 1; i <= 4; i++) {
      const r = R * (i / 4);
      const gap = 0.9 + i * 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, gap + t * 0.00002 * i, gap + t * 0.00002 * i + Math.PI * 1.5);
      ctx.stroke();
    }

    // slow sweep line (≈48s per revolution)
    const sweep = (t / 48000) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweep) * R, cy + Math.sin(sweep) * R);
    ctx.stroke();

    // counter-rotating tick ring (≈140s per revolution)
    const ring = -(t / 140000) * Math.PI * 2;
    for (let k = 0; k < 36; k++) {
      const a = ring + (k / 36) * Math.PI * 2;
      const r1 = R * 0.86, r2 = R * (k % 6 === 0 ? 0.92 : 0.89);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    // drifting coordinate crosses (very slow lateral drift)
    const drift = (t / 1000) * 1.2;
    for (let k = 0; k < 5; k++) {
      const x = ((k * 331 + drift) % (w + 80)) - 40;
      const y = h * (0.18 + (k * 0.17) % 0.6);
      ctx.beginPath();
      ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
      ctx.stroke();
    }
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let running = false, inView = true, rafId = null;

  function loop(now) {
    if (!running) return;
    draw(now);
    rafId = requestAnimationFrame(loop);
  }
  function setRunning(on) {
    if (on === running) return;
    running = on;
    if (on) rafId = requestAnimationFrame(loop);
    else if (rafId) cancelAnimationFrame(rafId);
  }
  function apply() {
    if (reduced.matches) { setRunning(false); draw(9000); } // static frame
    else setRunning(inView);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      apply();
    }, { threshold: 0 }).observe(field);
  }
  reduced.addEventListener ? reduced.addEventListener('change', apply) : null;
  apply();
})();
