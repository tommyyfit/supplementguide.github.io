/* 4.8.0 motion layer. No dependencies; safe to remove. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var hero = document.querySelector('.sg-library-hero');
  function count() {
    var s = window.SG && window.SG.state;
    return s ? (s.stack || []).length + (s.productStack || []).length : 0;
  }

  /* 3D orbit: one capsule for each item in the plan. */
  var cv = document.createElement('canvas');
  cv.className = 'sg-orbit';
  cv.setAttribute('aria-hidden', 'true');
  var ctx = hero && cv.getContext('2d');
  if (ctx) {
    hero.appendChild(cv);
    var W = 0, H = 0, spin = 0.6, speed = 0.004, frame = 0, visible = true, dragX = null, shown = -1, born = 0;
    var size = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      draw(performance.now());
    };
    var project = function (a, radius, y) {
      var x = Math.cos(a) * radius, z = Math.sin(a) * radius, tilt = 0.42;
      var y2 = y * Math.cos(tilt) + z * Math.sin(tilt), p = 1 / (1 - z / (radius * 4));
      return { x: W / 2 + x * p, y: H / 2 + y2 * p, p: p, z: z };
    };
    var draw = function (now) {
      if (!W || !H) return;
      var n = count(), dark = document.documentElement.classList.contains('dark');
      if (n !== shown) { if (shown >= 0 && n > shown) born = now; shown = n; }
      var R = Math.min(W * 0.4, H * 0.68), items = Math.min(n || 6, 24), list = [], i, p;
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      for (i = 0; i <= 64; i++) { p = project(i / 64 * 6.2832, R, 0); ctx[i ? 'lineTo' : 'moveTo'](p.x, p.y); }
      ctx.strokeStyle = dark ? 'rgba(143,211,170,.25)' : 'rgba(46,110,76,.22)'; ctx.lineWidth = 1; ctx.stroke();
      for (i = 0; i < items; i++) {
        p = project(spin + i / items * 6.2832, R, Math.sin(spin * 2 + i * 1.7) * 6);
        p.i = i; list.push(p);
      }
      list.push({ x: W / 2, y: H / 2, z: 0, p: 1, core: true });
      list.sort(function (a, b) { return a.z - b.z; });
      list.forEach(function (o) {
        var pop = !o.core && o.i === items - 1 && now - born < 600 ? 1 + Math.sin((now - born) / 600 * 3.1416) * 0.9 : 1;
        var r = (o.core ? H * 0.2 : H * 0.075) * o.p * pop;
        var g = ctx.createRadialGradient(o.x - r * 0.35, o.y - r * 0.4, r * 0.1, o.x, o.y, r);
        g.addColorStop(0, '#d9f5e4'); g.addColorStop(0.55, o.core || o.i % 2 ? '#4a9a6e' : '#d9a441'); g.addColorStop(1, '#1f4d36');
        ctx.globalAlpha = !n && !o.core ? 0.35 : 1;
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 6.2832); ctx.fill();
        if (o.core) {
          ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(r * 0.9) + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(n ? String(n) : '+', o.x, o.y + 1);
        }
        ctx.globalAlpha = 1;
      });
    };
    var run = function (now) {
      frame = 0;
      spin += speed; speed += (0.004 - speed) * 0.04;
      draw(now);
      wake();
    };
    var wake = function () {
      if (!frame && visible && !document.hidden && !still.matches) frame = requestAnimationFrame(run);
    };
    cv.addEventListener('pointerdown', function (e) { dragX = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (dragX === null) return;
      speed = (e.clientX - dragX) * 0.008; spin += speed; dragX = e.clientX;
      if (still.matches) draw(performance.now());
    });
    cv.addEventListener('pointerup', function () { dragX = null; });
    cv.addEventListener('pointercancel', function () { dragX = null; });
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(cv);
    document.addEventListener('visibilitychange', wake);
    if (still.addEventListener) still.addEventListener('change', wake);
    /* keeps the number right when motion is off */
    document.addEventListener('click', function () { setTimeout(function () { draw(performance.now()); }, 50); });
    setTimeout(function () { draw(performance.now()); wake(); }, 600);
  }

  /* Nothing to save, export, copy or share yet: grey those out. */
  var actions = document.querySelectorAll('[onclick="saveStackProfile()"],[onclick="exportStackText()"],[onclick="copyStackToClipboard()"],[onclick="shareStack()"]');
  var last = null;
  (function sync() {
    var n = count();
    if (n !== last) {
      last = n;
      actions.forEach(function (b) { b.disabled = !n; });
      cv.hidden = !n;
    }
    setTimeout(sync, 250);
  })();

  /* A dot flies from the pressed button to the plan when something is added. */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button');
    if (!btn || still.matches || !document.body.animate) return;
    var before = count(), from = btn.getBoundingClientRect();
    setTimeout(function () {
      if (count() <= before) return;
      var target = [document.getElementById('fab-count'), document.getElementById('stack-sidebar')].find(function (el) {
        if (!el) return false;
        var r = el.getBoundingClientRect();
        return r.width && r.bottom > 0 && r.top < innerHeight;
      }) || cv;
      var to = target.getBoundingClientRect(), dot = document.createElement('i');
      dot.className = 'sg-fly';
      document.body.appendChild(dot);
      var x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2, y1 = to.top + Math.min(to.height / 2, 36);
      dot.animate([
        { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1)' },
        { transform: 'translate(' + (x0 + x1) / 2 + 'px,' + (Math.min(y0, y1) - 70) + 'px) scale(1.5)' },
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.4)' }
      ], { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = function () { dot.remove(); };
    }, 0);
  }, true);

  /* Cards lean towards the mouse. */
  var card = null;
  function reset() { if (card) card.style.transform = ''; card = null; }
  document.addEventListener('pointermove', function (e) {
    if (!fine.matches || still.matches) return reset();
    var el = e.target.closest && e.target.closest('.sg-ingredient-card,.sg-product-card');
    if (el !== card) reset();
    if (!el) return;
    card = el;
    var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = 'perspective(800px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 4) + 'deg) translateY(-2px)';
  }, { passive: true });
})();
