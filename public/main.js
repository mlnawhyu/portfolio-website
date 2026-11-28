/* Portfolio interactions: language, theme, depth track, seismic canvas,
   notebook tabs, lightbox, scroll reveal, copy-to-clipboard. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function lang() { return root.getAttribute('data-lang') === 'id' ? 'id' : 'en'; }

  /* ---------- language ---------- */
  function syncLangButtons() {
    $$('[data-setlang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-setlang') === lang())); });
  }
  function setLang(l) {
    root.setAttribute('data-lang', l); root.lang = l; store('pf-lang', l);
    syncLangButtons(); buildTrack();
  }
  $$('[data-setlang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-setlang')); }); });
  syncLangButtons();

  /* ---------- theme ---------- */
  var themeMeta = $('meta[name="theme-color"]');
  function applyThemeMeta() { if (themeMeta) themeMeta.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#14120f' : '#efe9dd'); }
  applyThemeMeta();
  $('#btn-theme').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store('pf-theme', next); applyThemeMeta(); drawSeis(1);
  });
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onMq = function (e) { if (!store('pf-theme')) { root.setAttribute('data-theme', e.matches ? 'dark' : 'light'); applyThemeMeta(); drawSeis(1); } };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- mobile menu ---------- */
  var menu = $('#menu'), menuBtn = $('#btn-menu');
  function setMenu(open) {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('lock', open);
    menuBtn.innerHTML = open
      ? '<span data-l="en">Close</span><span data-l="id">Tutup</span>'
      : '<span data-l="en">Menu</span><span data-l="id">Menu</span>';
    if (open) { var a = $('a', menu); if (a) a.focus(); }
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- seismic wiggle-trace canvas (hero) ---------- */
  var cv = $('#seis'), ctx = cv && cv.getContext && cv.getContext('2d');
  // deterministic pseudo-random so the section looks the same on every redraw
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  var horizons = (function () {
    var r = rng(7), list = [], refl = [0.95, -0.7, 0.8, -0.95, 0.6, 0.85, -0.55, 0.7];
    for (var k = 0; k < refl.length; k++) {
      list.push({ base: 0.14 + k * 0.105 + r() * 0.03, amp: 0.015 + r() * 0.03, freq: 0.8 + r() * 1.4, ph: r() * 6.28, dip: 0.05 + k * 0.012, refl: refl[k] });
    }
    return list;
  })();
  function ricker(s) { var s2 = s * s; return (1 - 2 * s2) * Math.exp(-s2); }
  function drawSeis(progress) {
    if (!ctx) return;
    var rect = cv.getBoundingClientRect(), W = rect.width, H = rect.height;
    if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var cs = getComputedStyle(root);
    var fill = cs.getPropertyValue('--seis-fill').trim(), line = cs.getPropertyValue('--seis-line').trim(), rust = cs.getPropertyValue('--rust').trim();
    var n = Math.max(24, Math.round(W / 11)), dx = W / (n + 1), gain = dx * 1.05, w = Math.max(3.2, H * 0.011);
    var faultX = W * 0.64, top0 = 26;
    function tk(h, x) {
      var u = x / W, t = (h.base + h.dip * u + h.amp * Math.sin(u * Math.PI * h.freq + h.ph)) * H;
      if (x > faultX + (t - H * 0.5) * 0.18) t += H * 0.045; // normal fault throw
      return t;
    }
    var shown = Math.ceil(n * progress), step = 1.5;
    for (var i = 0; i < shown; i++) {
      var x0 = dx * (i + 1), r = rng(101 + i);
      var pts = [];
      for (var y = top0; y <= H; y += step) {
        var v = 0;
        for (var k = 0; k < horizons.length; k++) v += horizons[k].refl * ricker((y - tk(horizons[k], x0)) / w);
        v += (r() - 0.5) * 0.08;
        pts.push(v);
      }
      // variable-area fill (positive lobes)
      ctx.beginPath(); ctx.moveTo(x0, top0);
      for (var j = 0; j < pts.length; j++) ctx.lineTo(x0 + Math.max(0, pts[j]) * gain, top0 + j * step);
      ctx.lineTo(x0, H); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
      // wiggle line
      ctx.beginPath();
      for (j = 0; j < pts.length; j++) { var px = x0 + pts[j] * gain, py = top0 + j * step; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.strokeStyle = line; ctx.lineWidth = 0.7; ctx.stroke();
    }
    // interpreter's picks: one horizon and the fault, in rust
    var reach = dx * (shown + 0.5);
    ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = rust; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var x = 0; x <= Math.min(W, reach); x += 3) { var yy = tk(horizons[3], x); if (x) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); }
    ctx.stroke();
    if (reach > faultX) {
      ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath();
      ctx.moveTo(faultX + (top0 + 10 - H * 0.5) * 0.18, top0 + 10); ctx.lineTo(faultX + (H * 0.5) * 0.18, H); ctx.stroke();
    }
    ctx.restore();
  }
  if (ctx) {
    var start = null, dur = 1700;
    var anim = function (t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      drawSeis(1 - Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(anim);
    };
    if (reduced) drawSeis(1); else setTimeout(function () { requestAnimationFrame(anim); }, 250);
    var rz;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { drawSeis(1); layout(); }, 120); });
  }

  /* ---------- depth track, nav state, progress ---------- */
  var scale = $('#scale'), cursor = $('#cursor'), depthEl = $('#depth'), prog = $('#prog'), bar = $('#bar');
  var secs = $$('[data-mk-en]'), navLinks = $$('.nav a'), markers = [], tops = [];
  var MAX_DEPTH = 4850; // metres, purely decorative
  function docMax() { return Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }
  function buildTrack() {
    if (!scale) return;
    markers.forEach(function (m) { m.remove(); }); markers = [];
    var l = lang();
    secs.forEach(function (s, i) {
      var a = document.createElement('a');
      a.className = 'mk'; a.href = '#' + s.id; a.tabIndex = -1;
      a.innerHTML = String(i + 1).padStart(2, '0') + '<em></em>';
      a.querySelector('em').textContent = s.getAttribute('data-mk-' + l);
      scale.appendChild(a); markers.push(a);
    });
    layout();
  }
  function layout() {
    var max = docMax();
    tops = secs.map(function (s) { return s.getBoundingClientRect().top + window.scrollY - 90; });
    markers.forEach(function (m, i) { m.style.top = (Math.min(1, Math.max(0, tops[i] / max)) * 100) + '%'; });
    onScroll();
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, f = Math.min(1, Math.max(0, y / docMax()));
    if (bar) bar.classList.toggle('scrolled', y > 8);
    if (prog) prog.style.transform = 'scaleX(' + f + ')';
    if (scale && cursor) {
      cursor.style.transform = 'translateY(' + (f * scale.clientHeight) + 'px)';
      depthEl.textContent = fmt(Math.round(f * MAX_DEPTH / 5) * 5);
    }
    var cur = -1;
    for (var i = 0; i < tops.length; i++) if (y >= tops[i] - 40) cur = i;
    markers.forEach(function (m, i) { m.classList.toggle('on', i === cur); });
    var id = cur >= 0 ? secs[cur].id : '';
    navLinks.forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + id)); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('load', layout);
  buildTrack();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  /* ---------- notebook tabs ---------- */
  var tabs = $$('.nb-tab');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) tab.focus();
    layout();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') j = 0; else if (k === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });
  if (tabs.length) selectTab(tabs[0]);

  /* ---------- lightbox ---------- */
  var lb = $('#lb'), lbi = $('#lbi'), lbc = $('#lbc'), lbn = $('#lbcount'), prev = $('#lbprev'), next = $('#lbnext');
  var group = [], idx = 0, lastFocus = null;
  function show(i) {
    idx = i; var b = group[i];
    lbi.src = b.getAttribute('data-src');
    var img = $('img', b); lbi.alt = img ? img.alt : '';
    lbc.textContent = b.getAttribute(lang() === 'id' ? 'data-id' : 'data-en') || '';
    lbn.textContent = (i + 1) + ' / ' + group.length;
    prev.disabled = i === 0; next.disabled = i === group.length - 1;
    lbi.style.animation = 'none'; void lbi.offsetWidth; lbi.style.animation = '';
  }
  function openLb(b) {
    var g = b.closest('[data-gallery]');
    group = $$('.zoom', g || document).filter(function (z) { return !z.closest('[hidden]'); });
    lastFocus = b; lb.hidden = false; document.body.classList.add('lock');
    show(Math.max(0, group.indexOf(b))); $('#lbx').focus();
  }
  function closeLb() { lb.hidden = true; lbi.removeAttribute('src'); document.body.classList.remove('lock'); if (lastFocus) lastFocus.focus(); }
  $$('.zoom').forEach(function (b) { b.addEventListener('click', function () { openLb(b); }); });
  $('#lbx').addEventListener('click', closeLb);
  prev.addEventListener('click', function () { if (idx > 0) show(idx - 1); });
  next.addEventListener('click', function () { if (idx < group.length - 1) show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft' && idx > 0) show(idx - 1);
      else if (e.key === 'ArrowRight' && idx < group.length - 1) show(idx + 1);
      else if (e.key === 'Tab') { // keep focus inside the dialog
        var f = $$('button:not([disabled])', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    } else if (!menu.hidden && e.key === 'Escape') { setMenu(false); menuBtn.focus(); }
  });
  // swipe on touch devices
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) { if (dx < 0 && idx < group.length - 1) show(idx + 1); else if (dx > 0 && idx > 0) show(idx - 1); }
  });

  /* ---------- scroll reveal ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add('in'); });

  /* ---------- copy to clipboard ---------- */
  var live = $('#copied');
  $$('[data-copy]').forEach(function (b) {
    var original = b.innerHTML, timer;
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      function ok() {
        b.classList.add('done');
        b.innerHTML = '<span data-l="en">Copied</span><span data-l="id">Tersalin</span>';
        live.textContent = lang() === 'id' ? 'Tersalin' : 'Copied';
        clearTimeout(timer);
        timer = setTimeout(function () { b.classList.remove('done'); b.innerHTML = original; live.textContent = ''; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { window.prompt('', text); });
      else window.prompt('', text);
    });
  });

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
