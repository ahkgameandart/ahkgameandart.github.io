// CALYVERA sayfalari: gunduz/gece, dil listesi, telefon menusu, acilistaki bulutlar
(function () {
  var h = document.documentElement, b = document.querySelector('.tema'), yaz = b && b.querySelector('span'), g = document.querySelector('.koy.g');
  function resim() { if (g && !g.src && h.classList.contains('gece')) { if (g.dataset.srcset) g.srcset = g.dataset.srcset; g.src = g.dataset.src; } }
  function etiket() { var k = h.classList.contains('gece'); if (yaz) yaz.textContent = k ? b.dataset.gunduz : b.dataset.gece; var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = k ? '#120C0B' : '#2E1A0F'; }
  if (b) b.addEventListener('click', function () { var k = h.classList.toggle('gece'); try { localStorage.setItem('calyvera-tema', k ? 'gece' : 'gunduz'); } catch (e) {} resim(); etiket(); });
  resim(); etiket();

  var d = document.querySelector('.diller'), ac = document.querySelector('.ac'), gez = document.getElementById('gez');
  function menu(a) { gez.classList.toggle('acik', a); ac.setAttribute('aria-expanded', a); }
  if (ac) { ac.addEventListener('click', function () { menu(!gez.classList.contains('acik')); }); gez.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); }); }
  document.addEventListener('click', function (e) { if (d && d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (d && d.open) { d.open = false; d.querySelector('summary').focus(); }
    if (ac && gez.classList.contains('acik')) { menu(false); ac.focus(); }
  });

  // ---------- bulutlar: sayfa acilisinda ve demoya giris-cikista (oyundaki gibi) ----------
  // [levha, x %, y %, en %, kayma x, kayma y, gecikme]
  var L = [[0, 8, 20, 62, -60, -40, .1], [1, 92, 24, 60, 60, -40, .05], [2, 50, 4, 74, 0, -70, .15], [3, 20, 58, 66, -70, 10, 0], [2, 82, 62, 70, 70, 10, .1], [0, 38, 96, 64, -30, 70, .05], [1, 70, 98, 60, 40, 70, .12], [3, 50, 40, 62, -45, -45, .25], [1, 52, 62, 54, 45, 40, .3], [4, 34, 30, 44, -50, -20, .45], [5, 66, 44, 46, 50, -10, .5]];
  var hero = document.querySelector('.acilis'), az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function resimler(kapan) { return L.map(function (a) { var i = new Image(); i.alt = ''; i.src = '/assets/calyvera/bulut-' + a[0] + '.webp'; i.style.cssText = 'left:' + a[1] + '%;top:' + a[2] + '%;width:max(' + a[3] + '%,' + a[3] * 6 + 'px);--x:' + a[4] + 'vw;--y:' + a[5] + 'vh;animation-delay:' + (kapan ? (.5 - a[6]) * .5 : a[6]) + 's'; return i; }); }
  function hazir(y, f) { var ok = 0; function g() { if (!ok) { ok = 1; f(); } } Promise.all(y.map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(g); setTimeout(g, 700); }
  function ac_(s, bitti) { var y = resimler(); hazir(y, function () { s.textContent = ''; y.forEach(function (i) { s.appendChild(i); }); s.className = 'bulutlar basla'; setTimeout(function () { h.classList.remove('bulutlu'); s.remove(); if (bitti) bitti(); }, 3300); }); }
  function kapat_(f) { if (az) { f(null); return; } var s = document.createElement('div'), y = resimler(true); s.className = 'bulutlar kapan'; s.setAttribute('aria-hidden', 'true'); hazir(y, function () { y.forEach(function (i) { s.appendChild(i); }); hero.appendChild(s); setTimeout(function () { f(s); }, 1250); }); }
  var s = document.querySelector('.bulutlar');
  if (s) { if (h.classList.contains('bulutlu')) { try { sessionStorage.setItem('calyvera-bulut', '1'); } catch (e) {} ac_(s); } else s.remove(); }

  // ---------- demo: 1. koyun ilk labirenti (dosyalari ancak "Oyna"ya basinca iner) ----------
  var oyna = document.querySelector('.oynat'); if (!oyna) return;
  var Y = JSON.parse(document.getElementById('demo-yazi').textContent), demo = null, mesgul = false;
  function yukari() { window.scrollTo({ top: hero.classList.contains('oyunda') && innerHeight <= 560 ? hero.getBoundingClientRect().top + scrollY : 0, behavior: 'instant' }); }
  matchMedia('(orientation:landscape)').addEventListener('change', function () { if (hero.classList.contains('oyunda')) setTimeout(yukari, 250); });   // telefon yan cevrilince
  function kapan() {
    if (mesgul || !demo) return; mesgul = true;
    kapat_(function (s) { demo.yok(); demo = window.calyveraDemo = null; hero.classList.remove('oyunda'); yukari(); oyna.disabled = false; mesgul = false; oyna.focus({ preventScroll: true }); if (s) ac_(s); });
  }
  oyna.addEventListener('click', function () {
    if (mesgul || demo) return; mesgul = true; oyna.disabled = true; var eski = hero.querySelector('.d-hata'); if (eski) eski.remove();
    var m = import('/assets/calyvera/demo/demo.js?v=' + oyna.dataset.surum); m.catch(function () {});
    kapat_(function (s) {
      var yaz = document.createElement('p'); yaz.className = 'd-yuk'; yaz.setAttribute('role', 'status'); yaz.textContent = Y.yuk; var z = setTimeout(function () { hero.appendChild(yaz); }, 500); hero.classList.add('oyunda'); yukari();
      function son() { clearTimeout(z); yaz.remove(); mesgul = false; if (s) ac_(s); }
      m.then(function (d) { return d.ac({ kap: hero, yazi: Y, kapat: kapan }); }).then(function (d) { demo = window.calyveraDemo = d; son(); }).catch(function (e) {
        console.warn('CALYVERA demo:', e); var a = hero.querySelector('.demo'); if (a) a.remove(); hero.classList.remove('oyunda'); oyna.disabled = false; var p = document.createElement('p'); p.className = 'd-hata'; p.setAttribute('role', 'alert'); p.textContent = Y.hata; hero.appendChild(p); son();
      });
    });
  });
})();
