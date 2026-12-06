// Header background: a grid of dots. Under the pointer they grow into coloured squares, then fade back to dots.
(function () {
  var hero = document.querySelector('.hero');
  if (!hero) return;

  var CELL = 28;                 // grid pitch in px
  var RADIUS = 120;              // reach of the pointer in px
  var FADE = 1.5;                // seconds for a lit cell to go back to a dot
  var DOT = 1.6, BIG = 13;       // dot size and full square size in px
  // colour by intensity (1 = just touched): lime -> sage -> steel blue -> deep blue
  var STOPS = [[0, [27, 47, 154]], [.22, [47, 79, 168]], [.45, [88, 122, 154]], [.72, [165, 201, 138]], [1, [217, 247, 122]]];
  var BASE = 'rgba(141,155,184,.32)';

  var cv = document.createElement('canvas');
  cv.className = 'hero-grid';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');

  var w = 0, h = 0, cols = 0, rows = 0, dpr = 1, heat = [], speed = [];
  var raf = 0, last = 0, active = 0;

  function resize() {
    var r = hero.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    w = Math.round(r.width); h = Math.round(r.height);
    cv.width = w * dpr; cv.height = h * dpr;
    cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
    heat = new Float32Array(cols * rows);
    speed = new Float32Array(cols * rows);
    for (var i = 0; i < speed.length; i++) speed[i] = .75 + Math.random() * .5;   // each cell fades at its own pace
    active = 0;
    draw();
  }

  function colour(t) {
    for (var i = 1; i < STOPS.length; i++) {
      if (t <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0]);
        return 'rgb(' + Math.round(a[1][0] + (b[1][0] - a[1][0]) * k) + ',' +
          Math.round(a[1][1] + (b[1][1] - a[1][1]) * k) + ',' + Math.round(a[1][2] + (b[1][2] - a[1][2]) * k) + ')';
      }
    }
    return 'rgb(217,247,122)';
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BASE;
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var t = heat[y * cols + x], cx = x * CELL + CELL / 2, cy = y * CELL + CELL / 2;
        if (t < .02) { ctx.fillRect(cx - DOT / 2, cy - DOT / 2, DOT, DOT); continue; }
        var e = t * t * (3 - 2 * t);                          // smoothstep: eases in and out
        var s = DOT + (BIG - DOT) * e, rad = Math.max(1.5, s / 2 * (1 - Math.min(1, e * 1.6)) + 2.5);
        ctx.fillStyle = colour(t);
        ctx.globalAlpha = .35 + .65 * Math.min(1, t * 2);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(cx - s / 2, cy - s / 2, s, s, rad); else ctx.rect(cx - s / 2, cy - s / 2, s, s);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = BASE;
      }
    }
  }

  function tick(ts) {
    var dt = Math.min(.05, (ts - (last || ts)) / 1000);
    last = ts; active = 0;
    for (var i = 0; i < heat.length; i++) {
      if (heat[i] > 0) { heat[i] = Math.max(0, heat[i] - dt / FADE * speed[i]); if (heat[i] > 0) active++; }
    }
    draw();
    if (active) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
  }

  function touch(px, py) {
    var x0 = Math.max(0, Math.floor((px - RADIUS) / CELL)), x1 = Math.min(cols - 1, Math.floor((px + RADIUS) / CELL));
    var y0 = Math.max(0, Math.floor((py - RADIUS) / CELL)), y1 = Math.min(rows - 1, Math.floor((py + RADIUS) / CELL));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var dx = x * CELL + CELL / 2 - px, dy = y * CELL + CELL / 2 - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d > RADIUS) continue;
        var v = 1 - d / RADIUS;
        if (v > heat[y * cols + x]) heat[y * cols + x] = v;
      }
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  hero.addEventListener('pointermove', function (e) {
    var r = cv.getBoundingClientRect();
    touch(e.clientX - r.left, e.clientY - r.top);
  });

  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero); else window.addEventListener('resize', resize);
  resize();
})();
