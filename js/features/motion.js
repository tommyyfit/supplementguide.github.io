/* Optional plan visualisation. Pause after settling and while outside the viewport. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  var hero = document.querySelector('.hero-art');
  function count() {
    var s = window.SG && window.SG.state;
    return s ? (s.stack || []).length + (s.productStack || []).length : 0;
  }

  /* 3D orbit: one capsule for each item in the plan. */
  var cv = document.createElement('canvas');
  cv.className = 'sg-orbit';
  cv.setAttribute('aria-hidden', 'true');
  var ctx = hero && window.ResizeObserver && window.IntersectionObserver && cv.getContext('2d');
  if (ctx) {
    hero.appendChild(cv);
    var W = 0, H = 0, spin = 0.6, frame = 0, visible = false, drag = null, shown = -1;
    var startSpin = spin, turn = 0, started = 0, duration = 0, accent = false;
    var size = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      if (!W || !H) return;
      var bw = Math.round(W * d), bh = Math.round(H * d);
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
      ctx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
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
        var t = duration ? Math.min(1, Math.max(0, (now - started) / duration)) : 1;
        var pop = accent && !o.core && o.i === items - 1 ? 1 + .12 * Math.sin(Math.PI * t) : 1;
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
    // Rest is the default. A single time-based settle is identical at 60 and 120 Hz.
    var canMove = function () { return visible && !document.hidden && !cv.hidden && !still.matches; };
    var stop = function () {
      if (frame) cancelAnimationFrame(frame);
      frame = duration = 0; accent = false;
    };
    var run = function (now) {
      frame = 0;
      if (!canMove()) { stop(); return; }
      var t = Math.max(0, Math.min(1, (now - started) / duration));
      spin = startSpin + turn * (1 - (1 - t) ** 3);
      draw(now);
      if (t < 1) frame = requestAnimationFrame(run);
      else stop();
    };
    var settle = function (delta, ms, added) {
      stop();
      if (!canMove()) return;
      startSpin = spin; turn = delta; started = performance.now(); duration = ms; accent = added;
      frame = requestAnimationFrame(run);
    };
    cv.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      stop();
      drag = { id: e.pointerId, x: e.clientX, time: performance.now(), speed: 0 };
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(8, now - drag.time);
      var distance = dx * .008;
      drag.speed = Math.max(-.009, Math.min(.009, distance / dt));
      drag.x = e.clientX; drag.time = now;
      spin += distance; draw(now);
    });
    cv.addEventListener('pointerup', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var glide = performance.now() - drag.time < 80 ? drag.speed * 48 : 0;
      drag = null;
      if (Math.abs(glide) > .005) settle(glide, 180, false);
    });
    ['lostpointercapture', 'pointercancel'].forEach(function (name) {
      cv.addEventListener(name, function (e) { if (drag && drag.id === e.pointerId) drag = null; });
    });
    cv.hidden = !count();
    shown = count();
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (!visible) stop();
      else draw(performance.now());
    }).observe(cv);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { drag = null; stop(); }
      else if (visible) draw(performance.now());
    });
    if (still.addEventListener) still.addEventListener('change', function () { stop(); draw(performance.now()); });
    document.addEventListener('planchange', function (event) {
      var n = event.detail;
      cv.hidden = !n;
      if (n === shown) return;
      var added = n > shown;
      shown = n;
      if (!n) { stop(); return; }
      size();
      settle(added ? .16 : -.10, 340, added);
    });
  }
})();

// Restrict transition work to visible cards. Repeated input replaces an in-flight effect.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const playing = new Map();
function animateOnce(element, frames, delay = 0) {
    if (!element?.animate || reduced.matches || document.hidden) return;
    playing.get(element)?.cancel();
    const animation = element.animate(frames, {
        duration: 170, easing: 'cubic-bezier(.18,.72,.24,1)', delay, fill: 'backwards'
    });
    playing.set(element, animation);
    animation.onfinish = animation.oncancel = () => {
        if (playing.get(element) === animation) playing.delete(element);
    };
}
function cancelEffects() {
    if (pending) cancelAnimationFrame(pending);
    pending = 0;
    for (const animation of playing.values()) animation.cancel();
    playing.clear();
}
reduced.addEventListener('change', () => { if (reduced.matches) cancelEffects(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelEffects(); });

const reveal = [{ opacity: .84, translate: '0 3px' }, { opacity: 1, translate: '0 0' }];
const pulse = [{ scale: '.95' }, { scale: '1.025', offset: .62 }, { scale: '1' }];
let pending = 0;
function revealCatalogue() {
    if (reduced.matches || document.hidden || pending) return;
    pending = requestAnimationFrame(() => {
        pending = 0;
        const grid = document.querySelector('.sg-catalog-grid:not(.hidden)');
        if (!grid) return;
        cancelEffects();
        let index = 0;
        for (const card of grid.children) {
            const box = card.getBoundingClientRect();
            if (box.top >= innerHeight || index >= 6) break;
            if (box.bottom > 0) animateOnce(card, reveal, index++ * 10);
        }
    });
}

// A language change or search only replaces text; do not make readers chase it.
document.addEventListener('languagechange', cancelEffects);
document.addEventListener('click', event => {
    if (event.target.closest('button:is([data-catalog-view],[data-catalog-layout],[data-brand-filter],[data-cat])[aria-pressed=false]')) {
        revealCatalogue();
    }
}, true);
document.addEventListener('change', event => {
    if (event.target.matches('#sort-select')) revealCatalogue();
    if (event.target.matches('[data-routine-toggle]')) {
        animateOnce(document.querySelector('#routine-progress-percent'), pulse);
    }
}, true);
let previousCount;
document.addEventListener('planchange', ({detail}) => {
    if (previousCount !== undefined && detail !== previousCount) {
        // Confirm the action at the visible count, not with a dot crossing the viewport.
        for (const badge of document.querySelectorAll('#stack-count,#fab-count')) {
            const box = badge.getBoundingClientRect();
            if (box.width && box.height && box.bottom > 0 && box.top < innerHeight) animateOnce(badge, pulse);
        }
    }
    previousCount = detail;
});
