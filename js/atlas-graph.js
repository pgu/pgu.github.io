// Atlas graph search (hidden behind the Konami code): a radial map of every node under "(me)", a search box,
// and a "Go to this node" action that sends the Atlas view there. Plain SVG, no dependencies.
(function () {
  var Core = window.AtlasCore, D = window.ATLAS;
  var btns = ['at-graph-btn', 'ac-graph-btn'].map(function (i) { return document.getElementById(i); }).filter(Boolean);
  if (!Core || !btns.length) return;
  var byId = Core.byId, parent = Core.parent, SVGNS = 'http://www.w3.org/2000/svg';
  var ROOT = Core.START, RING = 120;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sv(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function fold(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  /* ---------- layout: radial tree, angle shared out by leaf count ---------- */
  var pos = {}, rel = {}, nodes = [], maxR = 0;
  function leaves(n) { return n.children.length ? n.children.reduce(function (s, c) { return s + leaves(c); }, 0) : 1; }
  (function place(n, a0, a1, d) {
    var a = (a0 + a1) / 2, r = d * RING;
    pos[n.id] = { x: Math.cos(a) * r, y: Math.sin(a) * r };
    rel[n.id] = d; nodes.push(n); maxR = Math.max(maxR, r);
    var total = leaves(n), at = a0;
    n.children.forEach(function (c) { var span = (a1 - a0) * leaves(c) / total; place(c, at, at + span, d + 1); at += span; });
  })(byId[ROOT], -Math.PI / 2, Math.PI * 1.5, 0);
  var inGraph = {}; nodes.forEach(function (n) { inGraph[n.id] = true; });

  /* ---------- DOM ---------- */
  var ov = el('div', 'ag'); ov.hidden = true;
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Search the Atlas graph');
  var side = el('div', 'ag-side'), head = el('div', 'ag-head');
  head.appendChild(el('strong', null, 'Atlas graph'));
  var closeBtn = el('button', 'link-btn', 'Close (Esc)'); head.appendChild(closeBtn);
  var input = el('input', 'ag-input'); input.type = 'search'; input.placeholder = 'Search a node, e.g. Sources'; input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Search nodes');
  var list = el('ul', 'ag-results'); list.setAttribute('role', 'listbox');
  var detail = el('div', 'ag-detail'); detail.hidden = true;
  side.appendChild(head); side.appendChild(input); side.appendChild(list); side.appendChild(detail);
  var wrap = el('div', 'ag-map');
  var hint = el('div', 'ag-hint', 'Drag to pan, scroll to zoom, click a node to select it.');
  var svg = sv('svg', { 'class': 'ag-svg z0' });
  var gEdges = sv('g', {}), gLinks = sv('g', {}), gNodes = sv('g', {});
  svg.appendChild(gEdges); svg.appendChild(gLinks); svg.appendChild(gNodes);
  wrap.appendChild(svg); wrap.appendChild(hint);
  ov.appendChild(side); ov.appendChild(wrap); document.body.appendChild(ov);

  var edgeEls = {}, nodeEls = {};
  function colour(n, l) { return 'hsl(' + n.hue + ',70%,' + l + '%)'; }
  nodes.forEach(function (n) {
    if (n.id === ROOT) return;
    var p = pos[parent[n.id]], q = pos[n.id];
    var e = sv('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, 'class': 'ag-edge' });
    gEdges.appendChild(e); edgeEls[n.id] = e;           // keyed by the child end
  });
  (D.links || []).forEach(function (l) {                 // cross-links: dashed curves bent toward the centre
    if (!inGraph[l.a] || !inGraph[l.b]) return;
    var a = pos[l.a], b = pos[l.b], mx = (a.x + b.x) / 2 * .35, my = (a.y + b.y) / 2 * .35;
    gLinks.appendChild(sv('path', { d: 'M' + a.x + ' ' + a.y + ' Q' + mx + ' ' + my + ' ' + b.x + ' ' + b.y, 'class': 'ag-link' }));
  });
  nodes.forEach(function (n) {
    var d = rel[n.id], g = sv('g', { 'class': 'ag-node d' + Math.min(d, 4), transform: 'translate(' + pos[n.id].x + ',' + pos[n.id].y + ')' });
    g.appendChild(sv('circle', { 'class': 'ag-pulse', r: 14 }));
    g.appendChild(sv('circle', { 'class': 'ag-dot', r: Math.max(3, 8 - d), fill: colour(n, 62) }));
    var t = sv('text', { 'class': 'ag-lab' }); t.textContent = n.title; g.appendChild(t);
    var tt = sv('title', {}); tt.textContent = n.title; g.appendChild(tt);
    g.addEventListener('click', function (e) { e.stopPropagation(); if (!moved) select(n.id); });
    gNodes.appendChild(g); nodeEls[n.id] = g;
  });

  /* ---------- camera: viewBox pan / zoom ---------- */
  var pad = 90, base = { x: -maxR - pad, y: -maxR - pad, w: 2 * (maxR + pad), h: 2 * (maxR + pad) };
  var vb = { x: base.x, y: base.y, w: base.w, h: base.h }, camRaf = 0, moved = false;
  function applyVB() {
    svg.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h);
    var k = base.w / vb.w, px = svg.getBoundingClientRect().width;
    if (px) svg.style.setProperty('--u', vb.w / px);       // user units per screen pixel: labels keep a constant size while zooming
    // labels appear as you zoom in
    svg.setAttribute('class', 'ag-svg z' + (k >= 4 ? 3 : k >= 2.4 ? 2 : k >= 1.5 ? 1 : 0) + (selId ? ' has-sel' : ''));
  }
  // keep the viewBox at the aspect ratio of the box it is drawn in
  function fitRatio() {
    var r = wrap.getBoundingClientRect(); if (!r.width || !r.height) return;
    var ratio = r.width / r.height, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
    var bw = Math.max(base.w, base.h * ratio), bh = bw / ratio, k = base.w / vb.w;
    base = { x: -bw / 2, y: -bh / 2, w: bw, h: bh };
    vb.w = bw / k; vb.h = bh / k; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2;
  }
  function flyTo(x, y, k) {
    cancelAnimationFrame(camRaf);
    var to = { w: base.w / k, h: base.h / k }; to.x = x - to.w / 2; to.y = y - to.h / 2;
    if (reduced) { vb = to; applyVB(); return; }
    var from = { x: vb.x, y: vb.y, w: vb.w, h: vb.h }, t0 = null;
    camRaf = requestAnimationFrame(function step(now) {
      if (t0 == null) t0 = now;
      var u = Math.min(1, (now - t0) / 550), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      ['x', 'y', 'w', 'h'].forEach(function (p) { vb[p] = from[p] + (to[p] - from[p]) * e; });
      applyVB();
      if (u < 1) camRaf = requestAnimationFrame(step);
    });
  }
  function toSvg(cx, cy) { var r = svg.getBoundingClientRect(); return { x: vb.x + (cx - r.left) / r.width * vb.w, y: vb.y + (cy - r.top) / r.height * vb.h }; }
  wrap.addEventListener('wheel', function (e) {
    e.preventDefault(); cancelAnimationFrame(camRaf);
    var f = Math.exp((e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) * (e.ctrlKey ? .01 : .0015));
    var k = Math.min(8, Math.max(1, base.w / (vb.w * f))), nw = base.w / k, nh = base.h / k, p = toSvg(e.clientX, e.clientY);
    vb.x = p.x - (p.x - vb.x) * nw / vb.w; vb.y = p.y - (p.y - vb.y) * nh / vb.h; vb.w = nw; vb.h = nh;
    applyVB();
  }, { passive: false });
  var drag = null;
  wrap.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; moved = false; });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    if (!moved) { moved = true; cancelAnimationFrame(camRaf); wrap.classList.add('drag'); }
    var r = svg.getBoundingClientRect(); vb.x = drag.vx - dx / r.width * vb.w; vb.y = drag.vy - dy / r.height * vb.h; applyVB();
  });
  window.addEventListener('pointerup', function () { drag = null; wrap.classList.remove('drag'); setTimeout(function () { moved = false; }, 0); });
  wrap.addEventListener('click', function () { if (!moved && selId) select(null); });

  /* ---------- search ---------- */
  var searchable = nodes.filter(function (n) { return n.id !== ROOT; }).map(function (n) {
    return { n: n, t: fold(n.title), c: fold(n.caption), path: pathLabel(n.id) };
  });
  function pathLabel(id) {            // ancestors below "(me)", for telling apart nodes that share a name
    var p = Core.pathTo(id).slice(Core.pathTo(ROOT).length, -1);
    return p.map(function (x) { return byId[x].title; }).join(' › ');
  }
  function search(q) {
    q = fold(q.trim()); if (!q) return [];
    var out = [];
    searchable.forEach(function (s) {
      var i = s.t.indexOf(q), score = 0;
      if (i === 0) score = 100; else if (i > 0) score = s.t.charAt(i - 1) === ' ' ? 80 : 60; else if (s.c.indexOf(q) >= 0) score = 30;
      if (score) out.push({ s: s, score: score - rel[s.n.id] * .1 });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 12).map(function (o) { return o.s; });
  }
  var results = [], active = -1;
  function renderResults() {
    list.textContent = '';
    if (!input.value.trim()) { list.appendChild(el('li', 'ag-empty', 'Type to look for a node.')); return; }
    if (!results.length) { list.appendChild(el('li', 'ag-empty', 'No node matches.')); return; }
    results.forEach(function (s, i) {
      var li = el('li', 'ag-res' + (i === active ? ' on' : '') + (s.n.id === selId ? ' picked' : ''));
      li.setAttribute('role', 'option');
      li.appendChild(el('span', 'ag-res-t', s.n.title));
      if (s.path) li.appendChild(el('span', 'ag-res-p', s.path));
      li.addEventListener('click', function () { select(s.n.id); });
      li.addEventListener('mouseenter', function () { active = i; markActive(); });
      list.appendChild(li);
    });
  }
  function markActive() { [].forEach.call(list.children, function (li, i) { li.classList.toggle('on', i === active); }); }
  input.addEventListener('input', function () { results = search(input.value); active = results.length ? 0 : -1; renderResults(); });

  /* ---------- selection ---------- */
  var selId = null;
  function select(id) {
    selId = id;
    Object.keys(nodeEls).forEach(function (k) { nodeEls[k].setAttribute('class', nodeEls[k].getAttribute('class').replace(/ (sel|path|kid)/g, '')); });
    Object.keys(edgeEls).forEach(function (k) { edgeEls[k].setAttribute('class', 'ag-edge'); });
    if (!id) { detail.hidden = true; applyVB(); renderResults(); return; }
    var path = Core.pathTo(id).filter(function (x) { return inGraph[x]; });
    path.forEach(function (x) {
      nodeEls[x].setAttribute('class', nodeEls[x].getAttribute('class') + (x === id ? ' sel' : ' path'));
      if (edgeEls[x]) edgeEls[x].setAttribute('class', 'ag-edge path');
    });
    byId[id].children.forEach(function (c) {                // the children light up like the ancestors
      nodeEls[c.id].setAttribute('class', nodeEls[c.id].getAttribute('class') + ' kid');
      edgeEls[c.id].setAttribute('class', 'ag-edge path');
    });
    gNodes.appendChild(nodeEls[id]);                        // on top
    var n = byId[id];
    detail.textContent = ''; detail.hidden = false;
    detail.appendChild(el('div', 'ag-d-t', n.title));
    var pl = pathLabel(id); if (pl) detail.appendChild(el('div', 'ag-d-p', pl));
    if (n.caption) detail.appendChild(el('div', 'ag-d-c', n.caption));
    var go = el('button', 'ag-go', 'Go to this node in the Atlas ›'); go.addEventListener('click', goSelected);
    detail.appendChild(go);
    detail.appendChild(el('div', 'ag-d-n', 'Not this one? Pick another result, or click the empty map.'));
    applyVB(); renderResults();
    // frame the node and its children together, close enough for their labels to be readable
    var pts = [pos[id]].concat(byId[id].children.map(function (c) { return pos[c.id]; }));
    var x0 = Math.min.apply(null, pts.map(function (q) { return q.x; })), x1 = Math.max.apply(null, pts.map(function (q) { return q.x; }));
    var y0 = Math.min.apply(null, pts.map(function (q) { return q.y; })), y1 = Math.max.apply(null, pts.map(function (q) { return q.y; }));
    var span = Math.max(x1 - x0, y1 - y0, 40);
    flyTo((x0 + x1) / 2, (y0 + y1) / 2, Math.min(8, Math.max(2.6, base.w / (span * 2.2))));
  }
  function goSelected() { if (!selId) return; var id = selId; close(); (location.hash === '#atlas-canvas' && Core.goToNodeCanvas ? Core.goToNodeCanvas : Core.goToNode)(id); }

  /* ---------- open / close ---------- */
  var opener = null;
  function open() {
    if (!ov.hidden) return;
    opener = document.activeElement; ov.hidden = false; document.body.classList.add('ag-open');
    fitRatio(); vb = { x: base.x, y: base.y, w: base.w, h: base.h }; applyVB();
    results = search(input.value); renderResults();
    input.focus(); input.select();
  }
  function close() {
    ov.hidden = true; document.body.classList.remove('ag-open');
    if (opener && opener.focus) opener.focus();
  }
  btns.forEach(function (b) { b.addEventListener('click', open); });
  closeBtn.addEventListener('click', close);
  if (window.ResizeObserver) new ResizeObserver(function () { if (!ov.hidden) { fitRatio(); applyVB(); } }).observe(wrap);

  // While the graph is open it owns the keyboard: the Atlas shortcuts (Esc, Backspace, the Konami detector) must not see it.
  window.addEventListener('keydown', function (e) {
    if (ov.hidden) return;
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!results.length) return;
      e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length; markActive();
    } else if (e.key === 'Enter' && document.activeElement === input) {
      e.preventDefault();
      if (active >= 0 && results[active] && results[active].n.id !== selId) select(results[active].n.id);
      else if (selId) goSelected();
    }
  }, true);
})();
