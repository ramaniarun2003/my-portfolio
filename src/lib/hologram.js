/* Hologram console engine. Plain JavaScript, no dependencies.
 *
 * create({ canvas, stage, nodes, onSelect, hint })
 *   canvas   full-bleed <canvas> behind the page content
 *   stage    empty element the hologram is centered on; it also takes pointer events
 *   nodes    [{ id, label, ring, angle, tone }]  ring is 0, 1 or 2; tone is 'ee' | 'cs' | 'ice' | 'bridge'
 *   onSelect called with a node id when the visitor clicks or taps a node
 *   hint     one line of text drawn centered under the hologram
 *   returns  { select(id), destroy() }
 *
 * signalLab({ canvas, frequency, smoothing })
 *   canvas     <canvas> for the AC to DC plot
 *   frequency  <input type="range"> 1 to 6
 *   smoothing  <input type="range"> 0 to 10
 *   returns    { destroy() }
 *
 * Colors are read from the CSS variables in tokens.css, so the canvas always matches the page.
 */
/* Ported from design-handoff/reference/hologram.js. Changes from the reference:
   the module wrapper (named exports in place of window.Hologram), bare catch clauses,
   the sizing and canvas type sizes from the spacing rebalance, and a line of
   instructions under the hologram in place of the yaw, pitch, and time readout. */
var global = window;

  var TAU = Math.PI * 2;

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function palette() {
    return {
      ee: cssVar('--ee', '#ffc46b'),
      cs: cssVar('--cs', '#4fd8ff'),
      ice: cssVar('--ice', '#bfeeff'),
      bridge: cssVar('--bridge', '#ffffff'),
      font: cssVar('--font', 'sans-serif')
    };
  }

  function reducedMotion() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* An icosahedron subdivided once: 42 vertices, 120 edges, all on the unit sphere. */
  function geodesic() {
    var p = (1 + Math.sqrt(5)) / 2;
    function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    var V = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map(norm);
    var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    var cache = {};
    function key(a, b) { return a < b ? a + '_' + b : b + '_' + a; }
    function mid(a, b) {
      var k = key(a, b);
      if (cache[k] == null) {
        V.push(norm([V[a][0] + V[b][0], V[a][1] + V[b][1], V[a][2] + V[b][2]]));
        cache[k] = V.length - 1;
      }
      return cache[k];
    }
    var E = {};
    F.forEach(function (f) {
      var a = mid(f[0], f[1]), b = mid(f[1], f[2]), c = mid(f[2], f[0]);
      [[f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]].forEach(function (g) {
        for (var i = 0; i < 3; i++) { var u = g[i], w = g[(i + 1) % 3]; E[key(u, w)] = [u, w]; }
      });
    });
    return { V: V, E: Object.keys(E).map(function (k) { return E[k]; }) };
  }

  var RINGS = [
    { r: 1.0, tx: 0.3, tz: 0.38, speed: 0.2, tone: 'ee' },
    { r: 1.2, tx: -0.35, tz: -0.22, speed: -0.14, tone: 'cs' },
    { r: 0.82, tx: 1.15, tz: 0.1, speed: 0.26, tone: 'ice' }
  ];
  var OCTA = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  var OCTA_EDGES = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]];

  function create(opts) {
    var cv = opts.canvas, stage = opts.stage, nodes = opts.nodes || [];
    var onSelect = opts.onSelect || function () {};
    var hint = opts.hint || '';
    var mesh = geodesic();
    var still = reducedMotion();
    var col = palette();
    var s = { yaw: 0.6, pitch: 0.36, spin: 1, orbit: 0, self: 0, last: 0, hover: null, selected: null, drag: false, moved: 0, ptr: { x: 0, y: 0, on: false } };
    var stars = [], seed = 11, raf = 0, dead = false;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 170; i++) stars.push([rnd(), rnd(), 0.25 + rnd() * 0.75, rnd() * 6.28]);

    /* Pointer position in canvas pixels, even if the page is scaled. */
    function rel(e) {
      var r = cv.getBoundingClientRect(), k = cv.clientWidth / (r.width || 1);
      return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
    }
    function down(e) {
      var p = rel(e);
      s.drag = true; s.moved = 0; s.ptr = { x: p[0], y: p[1], on: true };
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch { /* older browsers */ }
    }
    function move(e) {
      var p = rel(e);
      if (s.drag) {
        var dx = p[0] - s.ptr.x, dy = p[1] - s.ptr.y;
        s.yaw += dx * 0.008;
        s.pitch = Math.max(-1, Math.min(1, s.pitch + dy * 0.006));
        s.moved += Math.abs(dx) + Math.abs(dy);
      }
      s.ptr = { x: p[0], y: p[1], on: true };
    }
    function up() {
      var was = s.drag; s.drag = false;
      stage.classList.remove('is-dragging');
      if (was && s.moved < 6 && s.hover) onSelect(s.hover);   /* a click, not a drag */
    }
    function leave() { s.drag = false; s.ptr = { x: 0, y: 0, on: false }; stage.classList.remove('is-dragging'); }

    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointerleave', leave);
    stage.addEventListener('pointercancel', leave);

    function frame(now) {
      var dpr = Math.min(2, global.devicePixelRatio || 1);
      var W = cv.clientWidth, H = cv.clientHeight;
      if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      var t = now / 1000, live = still ? 0 : 1;
      var dt = Math.min(0.05, s.last ? t - s.last : 0.016); s.last = t;
      var cr = cv.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      var k = W / (cr.width || W);
      var sx = (sr.left - cr.left) * k, sy = (sr.top - cr.top) * k, sw = sr.width * k, sh = sr.height * k;
      /* Size the hologram to fill the stage: sphere, orbits and projector base together span about 2.55 R. */
      var usable = sh - 28;
      /* When the stage spans the window (stacked layout), keep the orbits and labels inside the screen. */
      var fit = sw > W * 0.8 ? 0.31 : 0.42;
      var R = Math.max(70, Math.min(sw * fit, usable / 2.65));
      var cx = sx + sw / 2, cy = sy + (usable - 2.55 * R) / 2 + 1.15 * R;

      /* Orbits ease to a stop while the visitor hovers or drags, so nodes are easy to hit. */
      var want = (s.hover || s.drag || still) ? 0 : 1;
      s.spin += (want - s.spin) * Math.min(1, dt * 6);
      s.orbit += dt * s.spin; s.self += dt * 0.35 * live;
      if (!s.drag) s.yaw += dt * 0.06 * s.spin;

      var cyw = Math.cos(s.yaw), syw = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
      function proj(x, y, z) {
        var x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        var y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        var f = 3.4 / (3.4 - z2);
        return [cx + x1 * R * f, cy - y1 * R * f, z2];
      }

      /* Star field with a little parallax. */
      var px = s.ptr.on ? (s.ptr.x - cx) / W : 0, py = s.ptr.on ? (s.ptr.y - cy) / H : 0;
      ctx.fillStyle = col.ice;
      stars.forEach(function (st) {
        var x = ((st[0] * W - px * 40 * st[2]) % W + W) % W;
        var y = (((st[1] - t * 0.004 * st[2] * live) % 1 + 1) % 1) * H - py * 30 * st[2];
        ctx.globalAlpha = (0.18 + 0.4 * st[2]) * (0.6 + 0.4 * Math.sin(t * 1.3 + st[3]));
        ctx.fillRect(x, y, st[2] * 1.6, st[2] * 1.6);
      });

      /* Bloom behind the sphere. */
      ctx.globalAlpha = 1;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
      g.addColorStop(0, 'rgba(120,220,255,0.22)'); g.addColorStop(0.5, 'rgba(80,180,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - R * 1.6, cy - R * 1.6, R * 3.2, R * 3.2);

      /* Projector base and light cone. */
      var by = cy + R * 1.22;
      g = ctx.createLinearGradient(0, by, 0, cy);
      g.addColorStop(0, 'rgba(140,225,255,0.12)'); g.addColorStop(1, 'rgba(140,225,255,0)');
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(cx - R * 0.45, by); ctx.lineTo(cx + R * 0.45, by); ctx.lineTo(cx + R * 0.95, cy); ctx.lineTo(cx - R * 0.95, cy);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = col.ice;
      for (var b = 0; b < 3; b++) {
        var rx = R * (0.45 + b * 0.3);
        ctx.globalAlpha = 0.55 - b * 0.14; ctx.setLineDash([10 + b * 4, 8]); ctx.lineDashOffset = (b % 2 ? 1 : -1) * t * 14 * live;
        ctx.beginPath(); ctx.ellipse(cx, by, rx, rx * 0.17, 0, 0, TAU); ctx.stroke();
      }
      ctx.setLineDash([]);

      /* Geodesic sphere: amber on the left, blue on the right, with a scan band moving through it. */
      var sg = ctx.createLinearGradient(cx - R * 0.7, 0, cx + R * 0.7, 0);
      sg.addColorStop(0, col.ee); sg.addColorStop(0.5, '#eafcff'); sg.addColorStop(1, col.cs);
      var ca = Math.cos(s.self), sn = Math.sin(s.self), scan = Math.sin(t * 0.9), SR = 0.78;
      var P = mesh.V.map(function (v) {
        var q = proj((v[0] * ca + v[2] * sn) * SR, v[1] * SR, (-v[0] * sn + v[2] * ca) * SR);
        q.push(v[1]); return q;
      });
      ctx.strokeStyle = sg; ctx.lineWidth = 1;
      mesh.E.forEach(function (e) {
        var a = P[e[0]], c = P[e[1]];
        var d = (a[2] + c[2]) / 2 / SR;
        var near = Math.max(0, 1 - Math.abs((a[3] + c[3]) / 2 - scan) / 0.22);
        ctx.globalAlpha = Math.min(1, 0.1 + 0.42 * Math.pow((d + 1) / 2, 1.6) + near * 0.5);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      });
      ctx.fillStyle = '#ffffff';
      P.forEach(function (q) { if (q[2] > 0) { ctx.globalAlpha = 0.35 + 0.5 * q[2] / SR; ctx.fillRect(q[0] - 1.2, q[1] - 1.2, 2.4, 2.4); } });

      /* Counter-rotating core. */
      var oa = -s.self * 1.8, co = Math.cos(oa), so = Math.sin(oa), CR = 0.27 * (1 + 0.05 * Math.sin(t * 2.2));
      var Q = OCTA.map(function (v) {
        var x = v[0] * co + v[2] * so, z = -v[0] * so + v[2] * co;
        return proj(x * CR, (v[1] * 0.88 - z * 0.48) * CR, (v[1] * 0.48 + z * 0.88) * CR);
      });
      ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.shadowColor = col.ee; ctx.shadowBlur = 14;
      ctx.beginPath();
      OCTA_EDGES.forEach(function (e) { ctx.moveTo(Q[e[0]][0], Q[e[0]][1]); ctx.lineTo(Q[e[1]][0], Q[e[1]][1]); });
      ctx.stroke(); ctx.shadowBlur = 0;

      /* Orbit rings. */
      function ringPt(rg, th) {
        var x = rg.r * Math.cos(th), z = rg.r * Math.sin(th);
        var y1 = -z * Math.sin(rg.tx), z1 = z * Math.cos(rg.tx);
        return proj(x * Math.cos(rg.tz) - y1 * Math.sin(rg.tz), x * Math.sin(rg.tz) + y1 * Math.cos(rg.tz), z1);
      }
      ctx.lineWidth = 1;
      RINGS.forEach(function (rg) {
        ctx.strokeStyle = col[rg.tone];
        var prev = ringPt(rg, 0);
        for (var n = 1; n <= 120; n++) {
          var q = ringPt(rg, n / 120 * TAU);
          if (n % 5 !== 0) {
            ctx.globalAlpha = 0.14 + 0.5 * Math.pow((q[2] / rg.r + 1) / 2, 1.5);
            ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
          }
          prev = q;
        }
      });

      /* Section nodes, back to front, with hit testing against the pointer. */
      var mx = s.ptr.x, my = s.ptr.y, hit = null;
      ctx.font = '600 11px ' + col.font; ctx.textBaseline = 'middle';
      try { ctx.letterSpacing = '1.5px'; } catch { /* not supported everywhere */ }
      var drawn = nodes.map(function (n) {
        var rg = RINGS[n.ring], q = ringPt(rg, n.angle + s.orbit * rg.speed);
        return { n: n, x: q[0], y: q[1], z: q[2] / rg.r };
      }).sort(function (a, c) { return a.z - c.z; });
      drawn.forEach(function (d) {
        var n = d.n, c = col[n.tone] || col.ice, f = (d.z + 1) / 2, on = s.selected === n.id, hot = s.hover === n.id || on;
        var size = 4 + 3.5 * f + (hot ? 2 : 0), dir = d.y < cy ? -1 : 1;
        var tw = ctx.measureText(n.label).width, lx = d.x - tw / 2, ly = d.y + dir * (size + 26);
        if (s.ptr.on && (Math.hypot(mx - d.x, my - d.y) < size + 16 || (mx > lx - 6 && mx < lx + tw + 6 && Math.abs(my - ly) < 12))) hit = n.id;
        ctx.globalAlpha = 0.35 + 0.65 * f; ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = hot ? 22 : 10;
        ctx.beginPath(); ctx.arc(d.x, d.y, size, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.globalAlpha = hot ? 1 : 0.5 * (0.4 + 0.6 * f);
        ctx.beginPath(); ctx.arc(d.x, d.y, size + 6, 0, TAU); ctx.stroke();
        if (hot) { ctx.setLineDash([4, 5]); ctx.lineDashOffset = -t * 20; ctx.beginPath(); ctx.arc(d.x, d.y, size + 12, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
        ctx.globalAlpha = hot ? 0.9 : 0.35;
        ctx.beginPath(); ctx.moveTo(d.x, d.y + dir * (size + 8)); ctx.lineTo(d.x, ly - dir * 9); ctx.stroke();
        ctx.globalAlpha = hot ? 1 : 0.6 + 0.4 * f; ctx.fillStyle = hot ? '#ffffff' : c; ctx.fillText(n.label, lx, ly);
        if (on) {
          /* Leader line from the open node toward the panel on the right. */
          var ex = sx + sw - 2, ey = sy + 21, bx = d.x + size + 14;
          ctx.globalAlpha = 0.8; ctx.strokeStyle = c; ctx.setLineDash([2, 4]); ctx.lineDashOffset = -t * 24 * live;
          ctx.beginPath(); ctx.moveTo(bx, d.y); ctx.lineTo(Math.max(bx, ex - 26), d.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = c; ctx.fillRect(ex - 3, ey - 3, 6, 6);
        }
      });
      if (hit !== s.hover) { s.hover = hit; stage.classList.toggle('is-hot', !!hit); }

      /* One line of instructions under the hologram. */
      if (hint) {
        ctx.globalAlpha = 0.8; ctx.fillStyle = col.ice; ctx.font = '500 11px ' + col.font;
        ctx.fillText(hint, cx - ctx.measureText(hint).width / 2, sy + sh - 8);
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (dead) return;
      frame(now);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return {
      select: function (id) { s.selected = id || null; },
      destroy: function () {
        dead = true; cancelAnimationFrame(raf);
        stage.removeEventListener('pointerdown', down);
        stage.removeEventListener('pointermove', move);
        stage.removeEventListener('pointerup', up);
        stage.removeEventListener('pointerleave', leave);
        stage.removeEventListener('pointercancel', leave);
      }
    };
  }

  /* AC to DC: a sine wave, full-wave rectified, then smoothed by a capacitor.
     The output follows the rectified wave upward and decays exponentially between peaks. */
  function signalLab(opts) {
    var cv = opts.canvas, freqInput = opts.frequency, smoothInput = opts.smoothing;
    var still = reducedMotion(), col = palette(), raf = 0, dead = false;

    function frame(now) {
      var w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(2, global.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      var c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);

      /* Graticule. */
      c.strokeStyle = 'rgba(191,238,255,0.16)'; c.lineWidth = 1; c.beginPath();
      for (var i = 1; i < 8; i++) { c.moveTo(w * i / 8, 0); c.lineTo(w * i / 8, h); }
      for (var j = 1; j < 4; j++) { c.moveTo(0, h * j / 4); c.lineTo(w, h * j / 4); }
      c.stroke();

      var freq = +freqInput.value || 3, smooth = +smoothInput.value;
      var phase = still ? 0.6 : now / 1000 * 2.2;
      var tau = smooth ? 0.015 * Math.pow(1.7, smooth) : 0;
      var N = 300, du = 1 / N, y0 = h * 0.6, amp = h * 0.32;
      var out = [], vo = 0, lo = 9, hi = 0;
      /* Start one window early so the output has settled by the left edge. */
      for (var n = -N; n <= N; n++) {
        var r = Math.abs(Math.sin(TAU * freq * n * du - phase));
        vo = tau ? Math.max(r, vo * Math.exp(-du / tau)) : r;
        if (n >= 0) { out.push(vo); if (vo < lo) lo = vo; if (vo > hi) hi = vo; }
      }

      c.strokeStyle = 'rgba(191,238,255,0.4)'; c.beginPath(); c.moveTo(0, y0); c.lineTo(w, y0); c.stroke();
      c.strokeStyle = col.ee; c.globalAlpha = 0.55; c.lineWidth = 1.2; c.beginPath();
      for (var a = 0; a <= N; a++) { var x = w * a / N, y = y0 - Math.sin(TAU * freq * a * du - phase) * amp; if (a) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = '#ffffff'; c.shadowColor = col.cs; c.shadowBlur = 10; c.lineWidth = 2; c.beginPath();
      for (var d = 0; d <= N; d++) { var xo = w * d / N, yo = y0 - out[d] * amp; if (d) c.lineTo(xo, yo); else c.moveTo(xo, yo); }
      c.stroke(); c.shadowBlur = 0;

      c.font = '500 11px ' + col.font; c.textBaseline = 'alphabetic';
      try { c.letterSpacing = '1px'; } catch { /* not supported everywhere */ }
      c.fillStyle = col.ee; c.fillText('AC IN', 4, h - 6);
      c.fillStyle = '#ffffff'; c.fillText('DC OUT', 56, h - 6);
      var rip = 'RIPPLE ' + Math.round((hi - lo) * 100) + '%';
      c.fillStyle = col.ice; c.fillText(rip, w - c.measureText(rip).width - 4, h - 6);
    }

    function loop(now) { if (dead) return; frame(now); raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    return { destroy: function () { dead = true; cancelAnimationFrame(raf); } };
  }

export { create, signalLab };
