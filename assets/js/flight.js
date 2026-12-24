/* AHK Game&Art — ana sayfadaki mini uçuş, balon seçimi ve ekran görüntüsü şeridi.
   Harici kütüphane, çerez veya kayıt yok: skor ve seçilen balon sayfa kapanınca silinir. */
{
  const $ = s => document.querySelector(s);
  const base = document.currentScript.src.replace(/js\/[^/]*$/, 'img/');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mini oyun ---------- */
  const hero = $('.flight'), cv = hero.querySelector('canvas'), g = cv.getContext('2d');
  const stage = $('.stage'), push = $('.push'), over = $('.over');
  const scoreEl = $('.score b'), finalEl = $('.over b span'), lifeImgs = [...document.querySelectorAll('.lives img')];
  const load = p => { const i = new Image(); i.src = base + p; i.onload = () => { if (!running) draw(); }; return i; };
  const kinds = [['makas', 1.05], ['roket', 1.05], ['kalem', 1], ['testere', .72], ['catal', 1.05], ['dart', 1.05], ['dikenli-gulle', .72]]
    .map(([n, s]) => ({ img: load(`obstacles/${n === 'roket' ? 'rocket' : n}.webp`), s, spin: /testere|gulle/.test(n) }));
  let skin = load('balloons/sicakhava-renkli.webp');

  let W = 0, H = 0, top = 0, bw = 90, bh = 113, floor = 0, unit = 1;
  let y = 0, vy = 0, hold = false, playing = false, running = false, seen = true;
  let obs = [], wait = .4, score = 0, lives = 3, safe = 0, t = 0, last = 0, cam = 0;

  function size() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight; top = stage.offsetTop;
    cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    floor = H - 62;
    unit = Math.min(1, Math.max(.62, (H - top) / 480));
    bh = 142 * unit; bw = bh * 238 / 300;
    if (!y) y = top + (floor - top) * .45;
    y = Math.min(Math.max(y, top + bh / 2), floor - bh / 2);
    if (!running) draw();
  }
  const bx = () => Math.max(bw * .75, Math.min(W * .24, 380));

  function step(dt) {
    t += dt; cam += dt * (playing ? 1 : .55);
    const speed = (playing ? Math.min(300 + score * 1.6, 560) : 190) * Math.max(.72, Math.min(1, W / 1100));
    let up = hold;
    if (!playing) {                                   // kendi kendine uçuş: engelden kaçar
      let aim = top + (floor - top) * (.46 + .2 * Math.sin(t * .8));
      for (const o of obs) if (o.x > bx() - bw && o.x < bx() + 300 && Math.abs(o.y - aim) < bh)
        aim = o.y > (top + floor) / 2 ? o.y - bh * 1.25 : o.y + bh * 1.25;
      up = y > aim;
    }
    vy += (up ? -1150 : 860) * unit * dt * (playing ? 1 : .5);
    vy = Math.max(-430 * unit, Math.min(440 * unit, vy));
    if (!playing) vy *= 1 - 1.6 * dt;
    y += vy * dt;
    const a = top + bh / 2 - 6, b = floor - bh / 2;
    if (y < a) { y = a; vy = 0; } if (y > b) { y = b; vy = 0; }

    wait -= dt;
    if (wait < 0) {
      const k = kinds[Math.random() * kinds.length | 0];
      const near = playing && Math.random() < .55 ? y : top + 40 + Math.random() * (floor - top - 80);
      obs.push({ k, x: W + 80, y: Math.max(top + 30, Math.min(floor - (playing ? 30 : 190 * unit), near)), r: 0, done: false });
      wait = playing ? Math.max(.62, 1.35 - score / 260) : 2.3;
    }
    safe -= dt;
    for (const o of obs) {
      o.x -= speed * dt * (o.k.spin ? 1 : 1.12); if (o.k.spin) o.r -= 5 * dt;
      if (!playing) continue;
      const half = 58 * unit * o.k.s, dx = (o.x - bx()) / (bw * .4 + half * .72), dy = (o.y - (y - bh * .08)) / (bh * .38 + half * (o.k.spin ? .7 : .2));
      if (safe <= 0 && dx * dx + dy * dy < 1) { lives--; safe = 1.5; vy = -160; lifeImgs.forEach((e, i) => e.classList.toggle('off', i >= lives)); if (!lives) return end(); }
      else if (!o.done && o.x < bx() - bw) { o.done = true; score += 5; scoreEl.textContent = score; }
    }
    obs = obs.filter(o => o.x > -120);
  }

  function puff(x, y, s, c) {
    g.fillStyle = c; g.beginPath();
    for (const [dx, dy, r] of [[-62, 0, 26], [-30, -20, 34], [14, -32, 42], [54, -8, 30], [80, 4, 20]]) { g.moveTo(x + (dx + r) * s, y + dy * s); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); }
    g.rect(x - 62 * s, y - 14 * s, 142 * s, 38 * s); g.fill();
  }
  const loop = (x, span) => ((x % span) + span) % span;
  function palm(x, y, s) {
    g.beginPath(); g.moveTo(x - 4 * s, y); g.quadraticCurveTo(x + 6 * s, y - 50 * s, x + 2 * s, y - 92 * s); g.lineTo(x + 8 * s, y - 92 * s); g.quadraticCurveTo(x + 14 * s, y - 50 * s, x + 6 * s, y); g.fill();
    for (const [ex, ey, cx, cy] of [[-52, -78, -26, -116], [-34, -58, -26, -96], [58, -78, 34, -118], [42, -56, 34, -96]]) {
      g.beginPath(); g.moveTo(x + 5 * s, y - 96 * s); g.quadraticCurveTo(x + cx * s, y + cy * s, x + ex * s, y + ey * s); g.quadraticCurveTo(x + cx * .7 * s, y + (cy + 24) * s, x + 5 * s, y - 88 * s); g.fill();
    }
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    const span = W + 500, s = Math.max(.7, Math.min(1.25, W / 1200));
    // uzak bulutlar
    for (const [px, py, k, v, c] of [[.08, .16, 1.1, 7, '#ffffff66'], [.38, .33, .8, 10, '#ffffff55'], [.72, .13, 1.4, 8, '#ffffff77'], [.95, .4, 1, 12, '#ffffff66'], [.55, .56, 1.2, 15, '#ffffff88'], [.2, .62, .9, 14, '#ffffff77']])
      puff(loop(px * span - cam * v, span) - 200, py * H, k * s, c);
    // oyunun çöl ufku: piramitler ve palmiyeler
    const hz = H - 26;
    for (const [px, w, h] of [[.12, 190, 120], [.23, 120, 72], [.62, 260, 176], [.74, 150, 92], [.98, 200, 128]]) {
      const x = loop(px * span - cam * 16, span) - 200;
      g.fillStyle = '#B4DFF8'; g.beginPath(); g.moveTo(x - w * s / 2, hz); g.lineTo(x, hz - h * s); g.lineTo(x + w * s / 2, hz); g.fill();
      g.fillStyle = '#A3D5F3'; g.beginPath(); g.moveTo(x + w * s * .16, hz); g.lineTo(x, hz - h * s); g.lineTo(x + w * s / 2, hz); g.fill();
    }
    g.fillStyle = '#93CBEE';
    for (const [px, k] of [[.05, .8], [.33, 1], [.4, .7], [.84, 1.05], [.9, .75]]) palm(loop(px * span - cam * 26, span) - 200, hz + 6, k * s);
    // engeller
    for (const o of obs) if (o.k.img.complete) {
      const d = 128 * unit * o.k.s; g.save(); g.translate(o.x, o.y); g.rotate(o.r); g.drawImage(o.k.img, -d / 2, -d / 2, d, d); g.restore();
    }
    // balon
    if (skin.complete && skin.naturalWidth && !(playing && safe > 0 && (t * 10 | 0) % 2)) {
      g.save(); g.translate(bx(), y); g.rotate(Math.max(-.16, Math.min(.16, vy / 2600))); g.drawImage(skin, -bw / 2, -bh / 2, bw, bh); g.restore();
    }
    // ön bulutlar: sonraki bölümün beyazına karışır
    g.fillStyle = '#fff'; g.beginPath();
    const n = Math.ceil(W / 120) + 4;
    for (let i = 0; i < n; i++) { const x = loop(i * 120 - cam * 40, n * 120) - 180, r = 62 + 22 * Math.sin(i * 2.4); g.moveTo(x + r, H + 8); g.arc(x, H + 8, r, 0, 7); }
    g.fill();
  }

  function frame(now) {
    if (!running) return;
    step(Math.min((now - last) / 1000, .04)); last = now; draw();
    if (running) requestAnimationFrame(frame);
  }
  function run() { if (running || !seen || document.hidden || (calm && !playing) || !over.hidden) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  function start() {
    playing = true; over.hidden = true; hero.classList.add('playing');
    score = 0; lives = 3; safe = 1; obs = []; wait = .7; vy = 0; scoreEl.textContent = 0; lifeImgs.forEach(e => e.classList.remove('off')); run();
  }
  function end() {
    playing = hold = running = false; push.classList.remove('on'); hero.classList.remove('playing');
    obs = obs.filter(o => o.x < W * .62); finalEl.textContent = score; over.hidden = false; draw();
  }
  const press = on => { if (on && !over.hidden) return; hold = on; push.classList.toggle('on', on); if (on && !playing) start(); };

  push.addEventListener('pointerdown', e => { e.preventDefault(); push.focus({ preventScroll: true }); push.setPointerCapture(e.pointerId); press(true); });
  stage.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('button,a,.over')) { e.preventDefault(); press(true); } });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => press(false));
  push.addEventListener('contextmenu', e => e.preventDefault());
  push.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(true); } });
  push.addEventListener('keyup', () => press(false));
  $('.again').addEventListener('click', () => { start(); push.focus({ preventScroll: true }); });

  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) run(); else { running = false; hold = false; } }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else run(); });
  size(); run();

  /* ---------- Balon seçimi ---------- */
  const wall = $('.wall'), pick = $('.pick');
  wall.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    wall.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-pressed', 'true');
    skin = load(`balloons/${b.dataset.id}.webp`);
    lifeImgs.forEach(i => { i.src = skin.src; });
    pick.querySelector('span').textContent = pick.dataset.text.replace('%', b.getAttribute('aria-label'));
    pick.querySelector('a').hidden = false;
  });

  /* ---------- Ekran görüntüleri ---------- */
  const reel = $('.reel');
  const slide = d => reel.scrollBy({ left: d * (reel.firstElementChild.offsetWidth + 28), behavior: calm ? 'auto' : 'smooth' });
  $('.arrows').addEventListener('click', e => { const b = e.target.closest('button'); if (b) slide(+b.value); });
  reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });
}
