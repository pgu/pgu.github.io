(function () {
  var P = window.PROFILE, JOBS = window.JOBS;
  var CAT = window.TECH_CATEGORY, COLOR = window.CATEGORY_COLOR;
  var now = new Date();
  var NOW_M = now.getFullYear() * 12 + now.getMonth();
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var state = { tech: null, cat: null, query: '' };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function mIdx(d) { return d ? d[0] * 12 + d[1] - 1 : NOW_M; }
  function fmt(d) { return d ? MONTHS[d[1] - 1] + ' ' + d[0] : 'Present'; }
  function category(t) { return CAT[t] || 'Other'; }
  function color(t) { return COLOR[category(t)]; }
  function duration(job) {
    var m = mIdx(job.end) - mIdx(job.start) + 1, y = Math.floor(m / 12), r = m % 12, out = [];
    if (y) out.push(y + ' yr' + (y > 1 ? 's' : ''));
    if (r) out.push(r + ' mo');
    return out.join(' ');
  }
  function workJobs() { return JOBS.filter(function (j) { return j.kind === 'work'; }); }

  /* ---------- hero ---------- */
  function renderHero() {
    $('name').textContent = P.name;
    $('title').textContent = P.title + ' · ' + P.tagline;
    $('summary').textContent = P.summary;
    $('meta').textContent = P.location + ' · ' + P.languages.join(' · ');
    P.links.forEach(function (l) {
      var a = el('a', null, l.label);
      a.href = l.url; a.target = '_blank'; a.rel = 'noopener';
      $('links').appendChild(a);
    });
  }

  /* ---------- tech chips ---------- */
  function techChip(t) {
    var c = el('button', 'chip', t);
    c.style.setProperty('--c', color(t));
    c.title = category(t) + ' — click to filter timeline';
    c.addEventListener('click', function () { setTech(t); go('timeline'); });
    return c;
  }

  /* ---------- timeline ---------- */
  // **keyword** -> <strong class="kw">; built with DOM nodes, never innerHTML
  function rich(parent, text) {
    text.split(/\*\*(.+?)\*\*/).forEach(function (chunk, i) {
      if (!chunk) return;
      if (i % 2) parent.appendChild(el('strong', 'kw', chunk)); else parent.appendChild(document.createTextNode(chunk));
    });
  }

  var details = [];     // the <details> element of every card that has details, for the global expand / collapse

  function syncExpandAll() {
    var all = details.length && details.every(function (d) { return d.open; });
    $('tl-expand').textContent = all ? 'Collapse all details ▴' : 'Expand all details ▾';
    $('tl-expand').disabled = !details.length;
  }

  /* ---------- certifications: a discreet, collapsed block; the items slide in one after another when it opens ---------- */
  var LEVEL = { Foundational: 'Foundational', Intermediate: 'Intermediate' };
  var HINT = 'Hover or focus a badge to read it.';

  function credlyBadges() {          // Qlik / Talend badges: each one links to its public Credly page
    var wrap = el('div', 'cert-group'), row = el('div', 'cert-row'), note = el('p', 'cert-note', HINT);
    note.setAttribute('aria-live', 'polite');
    window.BADGES.forEach(function (b, i) {
      var d = b.date.split('-'), when = MONTHS[+d[1] - 1] + ' ' + d[0];
      var a = el('a', 'cert');
      a.href = b.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.style.setProperty('--i', i);
      a.setAttribute('aria-label', b.name + ', ' + (LEVEL[b.level] || b.level) + ', ' + when + ' (opens Credly)');
      var img = el('img'); img.src = 'pictures/badges/' + b.id + '.png'; img.alt = ''; img.width = 56; img.height = 56; img.loading = 'lazy';
      a.appendChild(img);
      function show() { note.textContent = b.name + ' · ' + (LEVEL[b.level] || b.level) + ' · ' + when + ' · verify on Credly ↗'; note.classList.add('on'); }
      function hide() { note.textContent = HINT; note.classList.remove('on'); }
      a.addEventListener('pointerenter', show); a.addEventListener('focus', show);
      a.addEventListener('pointerleave', hide); a.addEventListener('blur', hide);
      row.appendChild(a);
    });
    wrap.appendChild(row); wrap.appendChild(note);
    return wrap;
  }

  // a picture pair (introduction first, then the certificate) opens in the lightbox; click or arrow keys for the second one
  function openPair(entry) { if (window.AtlasCore && AtlasCore.openPictures) AtlasCore.openPictures(entry.pictures, 0); }

  function uxBadges() {              // the badge is the introduction, the certificate is revealed on click
    var row = el('div', 'cert-row');
    window.CERTS.ux.forEach(function (c, i) {
      var b = el('button', 'cert'); b.type = 'button'; b.style.setProperty('--i', i);
      b.title = c.org + ' · ' + c.title + ' — click for the certificate';
      b.setAttribute('aria-label', c.org + ', ' + c.title + ' (opens the certificate)');
      var img = el('img'); img.src = c.pictures[0].src; img.alt = ''; img.width = 56; img.height = 56; img.loading = 'lazy';
      b.appendChild(img);
      b.addEventListener('click', function () { openPair(c); });
      row.appendChild(b);
    });
    return row;
  }

  function schoolChips() {           // programme introduction first, then the certificate
    var box = el('div', 'cert-chips');
    window.CERTS.bs.forEach(function (c, i) {
      var b = el('button', 'cert-chip'); b.type = 'button'; b.style.setProperty('--i', i);
      b.appendChild(el('b', null, c.org.replace(/ (Executive Education|Business School|Graduate School of Business|School of Management|Corporate Education)$/, '')));
      b.appendChild(document.createTextNode(' · ' + c.title));
      b.title = c.org + ' — click for the programme, then the certificate';
      b.addEventListener('click', function () { openPair(c); });
      box.appendChild(b);
    });
    return box;
  }

  // groups: any of 'qlik', 'ux', 'bs' (the timeline shows all three, an Atlas node one of them)
  function certs(track, groups) {    // track: add to the timeline's expand-all list (not for the Atlas panel)
    groups = (groups || ['qlik', 'ux', 'bs']).filter(function (g) { return g === 'qlik' ? window.BADGES : window.CERTS; });
    var counts = { qlik: (window.BADGES || []).length, ux: ((window.CERTS || {}).ux || []).length, bs: ((window.CERTS || {}).bs || []).length };
    var one = groups.length === 1 && groups[0];
    var title = one === 'qlik' ? 'Certifications (' + counts.qlik + ')' : one === 'ux' ? 'UX certification' :
      one === 'bs' ? 'Business school programmes (' + counts.bs + ')' :
      'Certifications (' + groups.reduce(function (n, g) { return n + counts[g]; }, 0) + ')';
    var det = el('details', 'tl-details tl-certs');
    det.appendChild(el('summary', 'tl-more', title));
    groups.forEach(function (g) {
      if (g === 'qlik') {
        if (!one) det.appendChild(el('p', 'cert-label', 'Qlik & Talend'));
        det.appendChild(credlyBadges());
      } else if (g === 'ux') {
        if (!one) det.appendChild(el('p', 'cert-label', 'User experience'));
        det.appendChild(uxBadges());
      } else if (one) {
        det.appendChild(schoolChips());
      } else {                         // inside the timeline block: one more level of disclosure
        var sub = el('details', 'tl-details cert-sub');
        sub.appendChild(el('summary', 'tl-more', 'Business school programmes (' + counts.bs + ')'));
        sub.appendChild(schoolChips());
        det.appendChild(sub);
      }
    });
    if (track) { details.push(det); det.addEventListener('toggle', syncExpandAll); }
    return det;
  }

  function renderTimeline() {
    var ol = $('timeline');
    ol.textContent = '';
    details = [];
    JOBS.forEach(function (j) {
      var li = el('li', 'tl-item ' + j.kind + (j.end ? '' : ' current'));
      li.dataset.id = j.id;
      var card = el('div', 'tl-card');
      var head = el('div', 'tl-head');
      var left = el('div');
      left.appendChild(el('span', 'tl-role', j.role));
      left.appendChild(document.createTextNode(' · '));
      left.appendChild(el('span', 'tl-org', j.org));
      head.appendChild(left);
      head.appendChild(el('div', 'tl-when', fmt(j.start) + ' – ' + fmt(j.end) + ' · ' + duration(j)));
      card.appendChild(head);
      card.appendChild(el('div', 'tl-place', j.place));
      if (j.blurb) card.appendChild(el('p', 'tl-blurb', j.blurb));
      if (j.points.length) {
        // native <details>: keyboard and screen-reader state for free, and the collapsed text is found by "find in page"
        var det = el('details', 'tl-details');
        det.appendChild(el('summary', 'tl-more', 'Details'));
        var ul = el('ul', 'tl-points');
        j.points.forEach(function (p) { var li = el('li'); rich(li, p); ul.appendChild(li); });
        det.appendChild(ul);
        details.push(det);
        det.addEventListener('toggle', syncExpandAll);
        card.appendChild(det);
      }
      if (j.certs && window.BADGES) card.appendChild(certs(true));
      if (j.tech.length) {
        var tt = el('div', 'tl-tech');
        j.tech.forEach(function (t) { tt.appendChild(techChip(t)); });
        card.appendChild(tt);
      }
      li.appendChild(card);
      ol.appendChild(li);
    });
    applyTimelineFilter();
    syncExpandAll();
  }

  function applyTimelineFilter() {
    var bar = $('filter-bar');
    JOBS.forEach(function (j) {
      var li = document.querySelector('.tl-item[data-id="' + j.id + '"]');
      if (!li) return;
      var on = !state.tech || j.tech.indexOf(state.tech) >= 0;
      li.classList.toggle('dim', !on);
      Array.prototype.forEach.call(li.querySelectorAll('.chip'), function (c) {
        c.classList.toggle('on', c.textContent === state.tech);
      });
    });
    bar.hidden = !state.tech;
    if (state.tech) {
      var n = JOBS.filter(function (j) { return j.tech.indexOf(state.tech) >= 0; }).length;
      bar.textContent = '';
      var s = el('span');
      s.appendChild(document.createTextNode('Highlighting '));
      s.appendChild(el('b', null, state.tech));
      s.appendChild(document.createTextNode(' — ' + n + ' role' + (n === 1 ? '' : 's')));
      var b = el('button', null, 'Clear ✕');
      b.addEventListener('click', function () { setTech(null); });
      bar.appendChild(s); bar.appendChild(b);
    }
  }

  function setTech(t) {
    state.tech = t;
    applyTimelineFilter();
    Array.prototype.forEach.call(document.querySelectorAll('.tm-row'), function (r) {
      r.classList.toggle('sel', r.dataset.tech === t);
    });
  }

  /* ---------- tech map ---------- */
  function techIndex() {
    var idx = {};
    workJobs().forEach(function (j) {
      j.tech.forEach(function (t) {
        var e = idx[t] || (idx[t] = { name: t, spans: [], months: 0 });
        e.spans.push(j);
        e.months += mIdx(j.end) - mIdx(j.start) + 1;
      });
    });
    return Object.keys(idx).map(function (k) { return idx[k]; });
  }

  function renderCatChips() {
    var box = $('tech-cats');
    box.textContent = '';
    Object.keys(COLOR).forEach(function (c) {
      var b = el('button', 'chip' + (state.cat === c ? ' on' : ''), c);
      b.style.setProperty('--c', COLOR[c]);
      b.addEventListener('click', function () {
        state.cat = state.cat === c ? null : c;
        renderCatChips(); renderTechMap();
      });
      box.appendChild(b);
    });
  }

  function renderTechMap() {
    var box = $('tech-map');
    box.textContent = '';
    var all = techIndex();
    var minM = Math.min.apply(null, workJobs().map(function (j) { return mIdx(j.start); }));
    var span = NOW_M - minM + 1, startY = Math.floor(minM / 12), endY = now.getFullYear();
    var q = state.query.toLowerCase();

    var axis = el('div', 'tm-axis');
    axis.appendChild(el('div'));
    var years = el('div', 'tm-years');
    for (var y = startY + 1; y <= endY; y += 3) {
      var i = el('i', null, String(y));
      i.style.left = ((y * 12 - minM) / span * 100) + '%';
      years.appendChild(i);
    }
    axis.appendChild(years);
    box.appendChild(axis);

    Object.keys(COLOR).forEach(function (cat) {
      if (state.cat && state.cat !== cat) return;
      var items = all.filter(function (t) {
        return category(t.name) === cat && (!q || t.name.toLowerCase().indexOf(q) >= 0);
      }).sort(function (a, b) { return b.months - a.months || a.name.localeCompare(b.name); });
      if (!items.length) return;
      var h = el('div', 'tm-cat', cat);
      h.style.setProperty('--c', COLOR[cat]);
      box.appendChild(h);
      items.forEach(function (t) {
        var row = el('div', 'tm-row' + (state.tech === t.name ? ' sel' : ''));
        row.dataset.tech = t.name;
        row.appendChild(el('div', 'tm-name', t.name));
        var track = el('div', 'tm-track');
        track.style.setProperty('--years', String(span / 12));
        track.style.setProperty('--c', COLOR[cat]);
        t.spans.forEach(function (j) {
          var bar = el('div', 'tm-bar');
          bar.style.left = ((mIdx(j.start) - minM) / span * 100) + '%';
          bar.style.width = ((mIdx(j.end) - mIdx(j.start) + 1) / span * 100) + '%';
          bar.title = j.role + ' @ ' + j.org + ' (' + fmt(j.start) + ' – ' + fmt(j.end) + ')';
          track.appendChild(bar);
        });
        row.appendChild(track);
        row.addEventListener('click', function () { showTechDetail(t); });
        box.appendChild(row);
      });
    });
    if (box.children.length === 1) box.appendChild(el('p', null, 'No match.'));
  }

  function showTechDetail(t) {
    setTech(t.name);
    var d = $('tech-detail');
    d.textContent = '';
    var firstY = Math.min.apply(null, t.spans.map(function (j) { return j.start[0]; }));
    var yrs = Math.max(1, Math.round(t.months / 12));
    d.appendChild(el('b', null, t.name));
    d.appendChild(document.createTextNode(' · ' + category(t.name) + ' · since ' + firstY + ' · ~' + yrs + ' yr' + (yrs > 1 ? 's' : '') + ' across ' +
      t.spans.length + ' role' + (t.spans.length > 1 ? 's' : '') + ': ' +
      t.spans.map(function (j) { return j.org; }).join(', ') + '. '));
    var a = el('a', null, 'Show in timeline →');
    a.href = '#timeline';
    d.appendChild(a);
  }

  /* ---------- routing ---------- */
  var VIEWS = ['timeline', 'tech', 'geo', 'game', 'atlas', 'atlas-canvas', 'canvas'];
  function go(v) { if (location.hash !== '#' + v) location.hash = v; else route(); }
  function route() {
    var v = location.hash.replace('#', '');
    if (VIEWS.indexOf(v) < 0) v = 'timeline';
    VIEWS.forEach(function (n) { $('view-' + n).hidden = n !== v; });
    Array.prototype.forEach.call(document.querySelectorAll('.tabs a[data-view]'), function (a) {
      var on = a.dataset.view === v;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');   // site navigation, not a tab widget
    });
    window.dispatchEvent(new CustomEvent('viewchange', { detail: v }));
  }

  window.App = { certs: certs, rich: rich, techChip: techChip, fmt: fmt, mIdx: mIdx, duration: duration, NOW_M: NOW_M, MONTHS: MONTHS };

  // skip link: move focus to the content without touching the hash (the hash picks the view)
  document.querySelector('.skip-link').addEventListener('click', function (e) {
    e.preventDefault();
    $('main').focus();
  });

  $('tl-expand').addEventListener('click', function () {
    var open = !details.every(function (d) { return d.open; });     // everything open already -> close all, else open all
    details.forEach(function (d) { d.open = open; });
    syncExpandAll();
  });

  renderHero();
  renderTimeline();
  renderCatChips();
  renderTechMap();
  $('tech-search').addEventListener('input', function (e) { state.query = e.target.value; renderTechMap(); });
  window.addEventListener('hashchange', route);
  route();
})();
