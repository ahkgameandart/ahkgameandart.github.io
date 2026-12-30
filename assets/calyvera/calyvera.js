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

  var s = document.querySelector('.bulutlar'); if (!s || !h.classList.contains('bulutlu')) return;
  try { sessionStorage.setItem('calyvera-bulut', '1'); } catch (e) {}
  // [levha, x %, y %, en %, kayma x, kayma y, gecikme]
  var L = [[0, 8, 20, 62, -60, -40, .1], [1, 92, 24, 60, 60, -40, .05], [2, 50, 4, 74, 0, -70, .15], [3, 20, 58, 66, -70, 10, 0], [2, 82, 62, 70, 70, 10, .1], [0, 38, 96, 64, -30, 70, .05], [1, 70, 98, 60, 40, 70, .12], [3, 50, 40, 62, -45, -45, .25], [1, 52, 62, 54, 45, 40, .3], [4, 34, 30, 44, -50, -20, .45], [5, 66, 44, 46, 50, -10, .5]];
  var y = L.map(function (a) { var i = new Image(); i.alt = ''; i.src = '/assets/calyvera/bulut-' + a[0] + '.webp'; i.style.cssText = 'left:' + a[1] + '%;top:' + a[2] + '%;width:max(' + a[3] + '%,' + a[3] * 6 + 'px);--x:' + a[4] + 'vw;--y:' + a[5] + 'vh;animation-delay:' + a[6] + 's'; return i; });
  function basla() { if (s.dataset.b) return; s.dataset.b = 1; y.forEach(function (i) { s.appendChild(i); }); s.classList.add('basla'); setTimeout(function () { h.classList.remove('bulutlu'); s.remove(); }, 3300); }
  Promise.all(y.map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(basla); setTimeout(basla, 700);
})();
