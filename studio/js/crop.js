/* Saora Studio — crop to the painting.
   The artist drags four corners onto the painting's corners; we flatten that shape into a straight
   rectangle (a perspective warp), all on the phone. Or they keep the whole photo.

   SaoraCrop.html({ mode })                          → editor markup (toggle, photo with handles, hint)
   SaoraCrop.mount(root, { src, crop, onChange })    → wires it up; returns { get(), destroy() }
   SaoraCrop.render(src, crop, maxSide)              → Promise<JPEG data URL> of the final image
   crop = { mode: 'crop' | 'whole', pts: [[x, y] × 4] }, points 0–1 across the ORIGINAL photo, clockwise from top-left. */
(function () {
  'use strict';

  var DEFAULT = [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]];
  var NAMES = ['Top-left', 'Top-right', 'Bottom-right', 'Bottom-left'];
  // The corner that shares each corner's top/bottom edge, and the one that shares its side edge.
  var ROW = [1, 0, 3, 2], COL = [3, 2, 1, 0];
  var SNAP = 12; // screen px: closer than this and an edge snaps exactly horizontal / vertical
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var round = function (v) { return Math.round(v * 10000) / 10000; };

  function valid(pts) {
    return Array.isArray(pts) && pts.length === 4 && pts.every(function (p) {
      return Array.isArray(p) && p.length === 2 && isFinite(p[0]) && isFinite(p[1]);
    });
  }
  /* Whatever order the artist dragged them into, hand back top-left, top-right, bottom-right, bottom-left. */
  function order(pts) {
    var cx = 0, cy = 0;
    pts.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; });
    return pts.slice().sort(function (a, b) {
      return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx);
    });
  }
  function loadImg(src) {
    return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; });
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* 3×3 projective map taking each `from` point to its `to` point (8 unknowns, Gaussian elimination). */
  function homography(from, to) {
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var u = from[i][0], v = from[i][1], x = to[i][0], y = to[i][1];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
      A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
    }
    for (var c = 0; c < 8; c++) {
      var piv = c;
      for (var r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      var t = A[c]; A[c] = A[piv]; A[piv] = t; t = b[c]; b[c] = b[piv]; b[piv] = t;
      if (Math.abs(A[c][c]) < 1e-12) return null;
      for (r = c + 1; r < 8; r++) {
        var f = A[r][c] / A[c][c];
        for (var k = c; k < 8; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    var h = new Array(8);
    for (c = 7; c >= 0; c--) {
      var s = b[c];
      for (k = c + 1; k < 8; k++) s -= A[c][k] * h[k];
      h[c] = s / A[c][c];
    }
    return h;
  }

  function render(src, crop, maxSide) {
    return loadImg(src).then(function (img) {
      var W = img.naturalWidth, H = img.naturalHeight;
      if (!crop || crop.mode !== 'crop' || !valid(crop.pts)) {
        var s0 = Math.min(1, maxSide / Math.max(W, H));
        var c0 = canvas(Math.round(W * s0), Math.round(H * s0));
        c0.getContext('2d').drawImage(img, 0, 0, c0.width, c0.height);
        return c0.toDataURL('image/jpeg', 0.88);
      }
      var q = order(crop.pts).map(function (p) { return [p[0] * W, p[1] * H]; });
      var d = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
      var w = Math.max(d(q[0], q[1]), d(q[3], q[2])), h = Math.max(d(q[0], q[3]), d(q[1], q[2]));
      var s = Math.min(1, maxSide / Math.max(w, h));
      var ow = Math.max(1, Math.round(w * s)), oh = Math.max(1, Math.round(h * s));
      var m = homography([[0, 0], [ow, 0], [ow, oh], [0, oh]], q);
      if (!m) return render(src, { mode: 'whole' }, maxSide);

      var sc = canvas(W, H), sctx = sc.getContext('2d');
      sctx.drawImage(img, 0, 0);
      var sd = sctx.getImageData(0, 0, W, H).data;
      var oc = canvas(ow, oh), octx = oc.getContext('2d'), out = octx.createImageData(ow, oh), od = out.data;
      var h0 = m[0], h1 = m[1], h2 = m[2], h3 = m[3], h4 = m[4], h5 = m[5], h6 = m[6], h7 = m[7];
      var W1 = W - 1, H1 = H - 1, o = 0;
      for (var y = 0; y < oh; y++) {
        var v = y + 0.5;
        for (var x = 0; x < ow; x++) {
          var u = x + 0.5, z = h6 * u + h7 * v + 1;
          var X = (h0 * u + h1 * v + h2) / z - 0.5, Y = (h3 * u + h4 * v + h5) / z - 0.5;
          if (X < 0) X = 0; else if (X > W1) X = W1;
          if (Y < 0) Y = 0; else if (Y > H1) Y = H1;
          var x0 = X | 0, y0 = Y | 0, x1 = x0 < W1 ? x0 + 1 : x0, y1 = y0 < H1 ? y0 + 1 : y0;
          var fx = X - x0, fy = Y - y0;
          var i00 = (y0 * W + x0) * 4, i10 = (y0 * W + x1) * 4, i01 = (y1 * W + x0) * 4, i11 = (y1 * W + x1) * 4;
          var a = (1 - fx) * (1 - fy), bb = fx * (1 - fy), cc = (1 - fx) * fy, dd = fx * fy;
          od[o] = sd[i00] * a + sd[i10] * bb + sd[i01] * cc + sd[i11] * dd;
          od[o + 1] = sd[i00 + 1] * a + sd[i10 + 1] * bb + sd[i01 + 1] * cc + sd[i11 + 1] * dd;
          od[o + 2] = sd[i00 + 2] * a + sd[i10 + 2] * bb + sd[i01 + 2] * cc + sd[i11 + 2] * dd;
          od[o + 3] = 255;
          o += 4;
        }
      }
      octx.putImageData(out, 0, 0);
      return oc.toDataURL('image/jpeg', 0.88);
    });
  }

  function html(o) {
    var crop = !o || o.mode !== 'whole';
    return '<div class="crop-seg" role="group" aria-label="How this photo goes on your site">' +
      '<button type="button" data-mode="crop" aria-pressed="' + crop + '">Crop to the painting</button>' +
      '<button type="button" data-mode="whole" aria-pressed="' + !crop + '">Whole photo</button></div>' +
      '<div class="crop-stage" data-stage><img data-cimg alt="' + ((o && o.alt) || 'Your photo') + '" draggable="false">' +
      '<svg class="crop-svg" data-svg aria-hidden="true"><path class="crop-dim" data-dim fill-rule="evenodd"/><path class="crop-grid" data-grid/>' +
      '<line class="crop-guide" data-gx/><line class="crop-guide" data-gy/><polygon class="crop-line" data-poly/></svg>' +
      NAMES.map(function (n, i) {
        return '<button type="button" class="crop-h" data-h="' + i + '" aria-label="' + n + ' corner. Drag it, or use the arrow keys."><span></span></button>';
      }).join('') +
      '<div class="crop-loupe" data-loupe hidden><canvas width="192" height="192"></canvas></div></div>' +
      '<p class="crop-hint" data-hint aria-live="polite"></p>';
  }

  function mount(root, o) {
    var q = function (s) { return root.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var st = {
      mode: o.crop && o.crop.mode === 'whole' ? 'whole' : 'crop',
      pts: o.crop && valid(o.crop.pts) ? o.crop.pts.map(function (p) { return p.slice(); }) : DEFAULT.map(function (p) { return p.slice(); }),
    };
    var stage = q('[data-stage]'), img = q('[data-cimg]'), svg = q('[data-svg]'), dim = q('[data-dim]'), poly = q('[data-poly]');
    var loupe = q('[data-loupe]'), lc = loupe.querySelector('canvas'), lctx = lc.getContext('2d'), hint = q('[data-hint]');
    var hs = qa('[data-h]'), box = { x: 0, y: 0, w: 0, h: 0 }, PAD = 26;
    var grid = q('[data-grid]'), gx = q('[data-gx]'), gy = q('[data-gy]'), snap = {};

    function get() {
      return { mode: st.mode, pts: order(st.pts).map(function (p) { return [round(p[0]), round(p[1])]; }) };
    }
    function changed() { if (o.onChange) o.onChange(get()); }
    function P(i) { return [box.x + st.pts[i][0] * box.w, box.y + st.pts[i][1] * box.h]; }
    function layout() {
      if (!img.naturalWidth || !stage.clientWidth) return;
      var cw = stage.clientWidth - PAD * 2, ch = stage.clientHeight - PAD * 2;
      var s = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      box.w = img.naturalWidth * s; box.h = img.naturalHeight * s;
      box.x = (stage.clientWidth - box.w) / 2; box.y = (stage.clientHeight - box.h) / 2;
      img.style.left = box.x + 'px'; img.style.top = box.y + 'px'; img.style.width = box.w + 'px'; img.style.height = box.h + 'px';
      svg.setAttribute('viewBox', '0 0 ' + stage.clientWidth + ' ' + stage.clientHeight);
      draw();
    }
    function draw() {
      var on = st.mode === 'crop';
      stage.classList.toggle('whole', !on);
      qa('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)); });
      hs.forEach(function (h, i) { h.hidden = !on; var p = P(i); h.style.left = p[0] + 'px'; h.style.top = p[1] + 'px'; });
      if (on && box.w) {
        var pts = [0, 1, 2, 3].map(P);
        poly.setAttribute('points', pts.map(function (p) { return p.join(','); }).join(' '));
        dim.setAttribute('d', 'M' + box.x + ',' + box.y + 'h' + box.w + 'v' + box.h + 'h' + -box.w + 'Z M' +
          pts.map(function (p) { return p.join(','); }).join(' L') + 'Z');
        // Thirds grid in the same perspective as the corners: if the painting's lines run with it,
        // the straightened result will be square.
        var m = homography([[0, 0], [1, 0], [1, 1], [0, 1]], pts);
        if (m) {
          var map = function (u, v) { var z = m[6] * u + m[7] * v + 1; return ((m[0] * u + m[1] * v + m[2]) / z) + ',' + ((m[3] * u + m[4] * v + m[5]) / z); };
          grid.setAttribute('d', [1 / 3, 2 / 3].map(function (t) { return 'M' + map(t, 0) + 'L' + map(t, 1) + 'M' + map(0, t) + 'L' + map(1, t); }).join(''));
        }
        // Guides while a corner is snapped straight
        var sp = snap.i != null ? P(snap.i) : null;
        gx.classList.toggle('on', !!(sp && snap.x));
        gy.classList.toggle('on', !!(sp && snap.y));
        if (sp) {
          gx.setAttribute('x1', sp[0]); gx.setAttribute('x2', sp[0]); gx.setAttribute('y1', box.y); gx.setAttribute('y2', box.y + box.h);
          gy.setAttribute('y1', sp[1]); gy.setAttribute('y2', sp[1]); gy.setAttribute('x1', box.x); gy.setAttribute('x2', box.x + box.w);
        }
      }
      hint.textContent = on
        ? 'Drag the corners onto the corners of the painting. Edges snap straight as they line up.'
        : 'The whole photo goes on your site, just as it is.';
    }
    /* Magnifier above the finger, so the corner under it can be placed exactly. */
    function showLoupe(i) {
      var p = P(i), L = 96, gap = 34;
      var top = p[1] - L - gap < 0 ? p[1] + gap : p[1] - L - gap;
      loupe.style.left = Math.max(0, Math.min(stage.clientWidth - L, p[0] - L / 2)) + 'px';
      loupe.style.top = top + 'px';
      loupe.hidden = false;
      var zoom = 2.5, across = (L / zoom) * (img.naturalWidth / box.w); // original pixels shown across the loupe
      var sx = st.pts[i][0] * img.naturalWidth - across / 2, sy = st.pts[i][1] * img.naturalHeight - across / 2;
      var k = lc.width / across;
      lctx.fillStyle = '#1d1c19'; lctx.fillRect(0, 0, lc.width, lc.height);
      var x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(img.naturalWidth, sx + across), y1 = Math.min(img.naturalHeight, sy + across);
      if (x1 > x0 && y1 > y0) lctx.drawImage(img, x0, y0, x1 - x0, y1 - y0, (x0 - sx) * k, (y0 - sy) * k, (x1 - x0) * k, (y1 - y0) * k);
      lctx.strokeStyle = '#c9a24d'; lctx.lineWidth = 3; lctx.beginPath();
      lctx.moveTo(lc.width / 2, 0); lctx.lineTo(lc.width / 2, lc.height); lctx.moveTo(0, lc.height / 2); lctx.lineTo(lc.width, lc.height / 2);
      lctx.stroke();
    }

    hs.forEach(function (h, i) {
      h.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        e.preventDefault(); h.focus({ preventScroll: true });
        var r = stage.getBoundingClientRect(), p = P(i), dx = e.clientX - (r.left + p[0]), dy = e.clientY - (r.top + p[1]);
        stage.classList.add('is-dragging');
        var move = function (ev) {
          var rr = stage.getBoundingClientRect();
          var x = ev.clientX - dx - rr.left, y = ev.clientY - dy - rr.top;
          var col = P(COL[i]), row = P(ROW[i]);
          var sx = Math.abs(x - col[0]) <= SNAP, sy = Math.abs(y - row[1]) <= SNAP;
          st.pts[i] = [
            sx ? st.pts[COL[i]][0] : clamp((x - box.x) / box.w), // side edge exactly vertical
            sy ? st.pts[ROW[i]][1] : clamp((y - box.y) / box.h), // top/bottom edge exactly horizontal
          ];
          if (((sx && !snap.x) || (sy && !snap.y)) && navigator.vibrate) { try { navigator.vibrate(8); } catch (err) {} }
          snap = { i: i, x: sx, y: sy };
          draw(); showLoupe(i);
        };
        var up = function () {
          removeEventListener('pointermove', move, true);
          removeEventListener('pointerup', up, true);
          removeEventListener('pointercancel', up, true);
          snap = {}; loupe.hidden = true; stage.classList.remove('is-dragging'); draw(); changed();
        };
        addEventListener('pointermove', move, true);
        addEventListener('pointerup', up, true);
        addEventListener('pointercancel', up, true);
        showLoupe(i);
      });
      h.addEventListener('keydown', function (e) {
        var d = e.shiftKey ? 0.02 : 0.004;
        var k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
        if (!k) return;
        e.preventDefault();
        st.pts[i] = [clamp(st.pts[i][0] + k[0]), clamp(st.pts[i][1] + k[1])];
        draw(); changed();
      });
    });
    qa('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { st.mode = b.dataset.mode; draw(); changed(); });
    });

    // Re-fit whenever the stage changes size (first paint, rotation, keyboard, window resize).
    var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(stage); else addEventListener('resize', layout);
    img.addEventListener('load', layout);
    img.src = o.src;
    if (img.complete) layout();
    draw();
    return {
      get: get,
      destroy: function () { if (ro) ro.disconnect(); else removeEventListener('resize', layout); },
    };
  }

  window.SaoraCrop = { html: html, mount: mount, render: render, DEFAULT: DEFAULT };
})();
