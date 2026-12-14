/* stylish-rng · the chaos engine */
(() => {
  const grid    = document.getElementById('grid');
  const flash   = document.getElementById('flash');
  const counter = document.getElementById('counter');
  const entropy = document.getElementById('entropy');

  const TICK_MS   = 70;     // how often the wall shuffles
  const FILL      = 0.22;   // fraction of cells re-rolled per tick
  const P_HOT     = 0.055;  // chance a touched cell goes gold
  const P_CYAN    = 0.03;   // chance it goes cyan instead
  const CELL_W    = 23;     // target cell width  (px)
  const CELL_H    = 25;     // target cell height (px)

  let cells = [];
  let total = 0;
  let generated = 0;

  const digit = () => (Math.random() * 10) | 0;

  /* ── build the wall to fill the viewport ─────── */
  function build() {
    const w = grid.clientWidth;
    const h = grid.clientHeight;
    if (w < 40 || h < 40) return;

    const cols = Math.max(6, Math.floor(w / CELL_W));
    const rows = Math.max(3, Math.floor(h / CELL_H));

    // font sized so digits feel dense but readable
    const fs = Math.max(11, Math.min(24, Math.floor(Math.min(w / cols, h / rows) * 0.6)));

    grid.style.setProperty('--cols', cols);
    grid.style.setProperty('--rows', rows);
    grid.style.setProperty('--fs', fs + 'px');

    grid.textContent = '';
    cells = [];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < cols * rows; i++) {
      const d = document.createElement('span');
      d.className = 'cell';
      d.textContent = digit();
      d.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2); // fixed depth variation
      frag.appendChild(d);
      cells.push(d);
    }
    grid.appendChild(frag);
    total = cells.length;
    counter.textContent = generated.toLocaleString('en-US') + ' digits generated';
  }

  /* ── one shuffle tick ────────────────────────── */
  function tick() {
    if (document.hidden || total === 0) return;

    const n = Math.max(3, (total * FILL) | 0);
    for (let k = 0; k < n; k++) {
      const c = cells[(Math.random() * total) | 0];
      c.textContent = digit();

      const r = Math.random();
      if (r < P_HOT) {
        c.classList.remove('cyan');
        c.classList.add('hot');
      } else if (r < P_HOT + P_CYAN) {
        c.classList.remove('hot');
        c.classList.add('cyan');
      } else if (r > 0.965) {
        c.classList.remove('hot', 'cyan'); // let the glow decay
      }
    }

    generated += n;
    counter.textContent = generated.toLocaleString('en-US') + ' digits generated';
  }

  /* ── reseed burst: click or space ────────────── */
  function burst() {
    for (const c of cells) c.textContent = digit();
    generated += total;
    counter.textContent = generated.toLocaleString('en-US') + ' digits generated';

    flash.classList.remove('go');
    void flash.offsetWidth; // restart animation
    flash.classList.add('go');
  }

  document.addEventListener('click', burst);
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      burst();
    }
  });

  /* ── hud: fake-but-convincing entropy + uptime ─ */
  const t0 = Date.now();
  setInterval(() => {
    entropy.textContent = 'entropy ' + (97.5 + Math.random() * 2.5).toFixed(3) + '%';
    const s = ((Date.now() - t0) / 1000) | 0;
    const hh = String((s / 3600) | 0).padStart(2, '0');
    const mm = String(((s / 60) | 0) % 60).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    entropy.title = `session uptime ${hh}:${mm}:${ss}`;
  }, 400);

  /* ── lifecycle ───────────────────────────────── */
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 180);
  });

  build();
  setInterval(tick, TICK_MS);
})();
