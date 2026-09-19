/* Saora Studio — the gallery's back room.
   Static, client-side prototype. Works live in localStorage; "Publish" snapshots them as the live site.
   The real product swaps `store` for the artist's sheet + Saora's build. Nothing else needs to change. */
(function () {
  'use strict';

  var KEY = 'saora-studio-v1';
  var IMG = 'img/';
  var SEED; function seed() { return SEED || (SEED = [
    w('The Phoenix', 'the-phoenix.webp', 2024, 2400, 'Oil on canvas', '80 × 100 cm', 'Fire and Feather', 'A phoenix rising through warm ochres and burnt reds. Painted in the Valencia studio, spring 2024.'),
    w('Summer', 'summer.webp', 2023, 1650, 'Oil on canvas', '60 × 80 cm', 'Valencia light', '', { sold: true }),
    w('Golden Day', 'golden-day.webp', 2024, 980, 'Oil on board', '45 × 60 cm', 'Valencia light', '', { draft: true }),
    w('Luna', 'luna.jpg', 2022, 480, 'Oil on paper', '30 × 45 cm', 'Night studies', ''),
    w('Cherry Fields', 'cherry-fields.webp', 2023, 1900, 'Oil on canvas', '70 × 100 cm', 'Orchards', '', { sold: true }),
    w('Portrait of a Woman', 'portrait-of-woman.webp', 2021, 1200, 'Oil on canvas', '50 × 70 cm', 'Portraits', ''),
    w('Golden Girl', 'golden-girl.webp', 2024, 1450, 'Oil on canvas', '60 × 85 cm', 'Portraits', ''),
    w('Angel of Spring', 'angel-of-spring.webp', 2024, 2100, 'Oil on canvas', '80 × 120 cm', 'Fire and Feather', '', { draft: true }),
    w('Dreaming', 'dreaming.webp', 2022, 760, 'Oil on board', '60 × 45 cm', 'Night studies', ''),
    w('Covered Window', 'covered-window.webp', 2023, 1100, 'Oil on canvas', '75 × 60 cm', 'Interiors', ''),
    w('Boat on the Lake', 'boat-on-lake.webp', 2021, 640, 'Oil on paper', '35 × 50 cm', 'Albufera', '', { sold: true }),
    w('Birds of Paradise', 'birds-of-paradise.webp', 2024, 2200, 'Oil on canvas', '80 × 120 cm', 'Fire and Feather', ''),
    w('Two Boats', 'two-boats.webp', 2020, 520, 'Oil on board', '55 × 40 cm', 'Albufera', '')
  ]); }
  function w(title, img, year, price, medium, size, series, desc, extra) {
    return Object.assign({ id: slug(title), title: title, img: IMG + img, year: year, price: price, medium: medium, size: size, series: series, desc: desc, cat: SEED_CATS[slug(title)] || '', sold: false, draft: false }, extra || {});
  }
  // Categories are a curated list, chosen with one tap — the artist's words, not a free field.
  var CATS = [
    { id: 'portrait', name: 'Portrait' }, { id: 'figurative', name: 'Figurative' }, { id: 'landscape', name: 'Landscape' },
    { id: 'still-life', name: 'Still life' }, { id: 'floral', name: 'Floral' }, { id: 'interior', name: 'Interior' },
    { id: 'cityscape', name: 'Cityscape' }, { id: 'abstract', name: 'Abstract' }
  ];
  var SEED_CATS = { 'the-phoenix': 'figurative', 'summer': 'portrait', 'golden-day': 'figurative', 'luna': 'portrait', 'cherry-fields': 'portrait', 'portrait-of-a-woman': 'portrait', 'golden-girl': 'portrait', 'angel-of-spring': 'figurative', 'dreaming': 'portrait', 'covered-window': 'interior', 'boat-on-the-lake': 'landscape', 'birds-of-paradise': 'floral', 'two-boats': 'landscape' };
  function catName(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].name; return ''; }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }

  var PAIRS = [
    { id: 'editorial', serif: "'Playfair Display', Georgia, serif", sans: "'Lato', sans-serif", serifName: 'Playfair Display', sansName: 'Lato', w: 400 },
    { id: 'classical', serif: "'Cormorant Garamond', Georgia, serif", sans: "'Lato', sans-serif", serifName: 'Cormorant Garamond', sansName: 'Lato', w: 500 },
    { id: 'bookish', serif: "'Libre Baskerville', Georgia, serif", sans: "'Work Sans', sans-serif", serifName: 'Libre Baskerville', sansName: 'Work Sans', w: 400 },
    { id: 'warm', serif: "'Fraunces', Georgia, serif", sans: "'Work Sans', sans-serif", serifName: 'Fraunces', sansName: 'Work Sans', w: 400 }
  ];
  var PALS = [
    { id: 'night', name: 'Gallery night', note: 'Near-black, brass', bg: '#0f0f0e', ink: '#f5f3ee', muted: '#a9a7a0', accent: '#c9a24d', line: '#2a2a27' },
    { id: 'plaster', name: 'Plaster', note: 'Warm white, terracotta', bg: '#f4efe6', ink: '#1c1b18', muted: '#6f6a60', accent: '#b3573a', line: '#d9d2c4' },
    { id: 'linen', name: 'Linen', note: 'Stone, sage', bg: '#ebe5d8', ink: '#2b2925', muted: '#736e64', accent: '#6b7a5a', line: '#d3cbbb' },
    { id: 'slate', name: 'Slate', note: 'Grey, umber', bg: '#2b2d2f', ink: '#ebe9e3', muted: '#a4a29b', accent: '#a08c6a', line: '#3d3f42' }
  ];

  /* ---------- state ---------- */
  var state = load() || fresh();
  (function migrate() {
    if (state.filter === undefined) state.filter = '';
    state.works.forEach(function (x) { if (x.cat === undefined) x.cat = SEED_CATS[x.id] || ''; });
  })();
  function fresh() {
    var works = seed().map(function (x) { return Object.assign({}, x); });
    var live = snapshot(works, { pair: 'editorial', pal: 'plaster' });
    // The seed has one price change pending, like the brief: Covered Window was €1,050 on the wall.
    live.works['covered-window'].price = 1050;
    return { artist: 'Adele', domain: 'adele-art.com', works: works, appearance: { pair: 'editorial', pal: 'plaster' }, live: live, view: 'grid', filter: '', add: null };
  }
  function snapshot(works, ap) {
    var m = {};
    works.forEach(function (x, i) { if (!x.draft) m[x.id] = { price: x.price, sold: x.sold, order: i }; });
    return { works: m, order: works.filter(function (x) { return !x.draft; }).map(function (x) { return x.id; }), appearance: Object.assign({}, ap) };
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.works ? s : null; } catch (e) { return null; } }
  var saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save on this device'); } }, 150); }

  function pending() {
    var out = [], n = 0, p = 0, s = 0;
    state.works.forEach(function (x) {
      if (x.draft) { n++; return; }
      var l = state.live.works[x.id];
      if (!l) { n++; return; }
      if (l.price !== x.price) p++;
      if (l.sold !== x.sold) s++;
    });
    var liveOrder = state.live.order.join(','), nowOrder = state.works.filter(function (x) { return !x.draft && state.live.works[x.id]; }).map(function (x) { return x.id; }).join(',');
    var removed = state.live.order.filter(function (id) { return !state.works.some(function (x) { return x.id === id; }); }).length;
    if (n) out.push(n + (n === 1 ? ' new work' : ' new works'));
    if (p) out.push(p + (p === 1 ? ' price change' : ' price changes'));
    if (s) out.push(s + (s === 1 ? ' sold' : ' sold'));
    if (removed) out.push(removed + ' removed');
    if (liveOrder !== nowOrder) out.push('order changed');
    if (state.live.appearance.pair !== state.appearance.pair || state.live.appearance.pal !== state.appearance.pal) out.push('appearance changed');
    return out;
  }

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function eur(n) { return '€' + Number(n || 0).toLocaleString('en-IE', { maximumFractionDigits: 0 }); }
  function byId(id) { for (var i = 0; i < state.works.length; i++) if (state.works[i].id === id) return state.works[i]; return null; }
  function pair() { return PAIRS.filter(function (p) { return p.id === state.appearance.pair; })[0] || PAIRS[0]; }
  function pal() { return PALS.filter(function (p) { return p.id === state.appearance.pal; })[0] || PALS[1]; }
  function isDesktop() { return window.matchMedia('(min-width: 1080px)').matches; }
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200); }
  var ICON_X = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11"/></svg>';
  var ICON_OK = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#c9a24d" stroke-width="1.4" aria-hidden="true"><circle cx="9" cy="9" r="8"/><path d="M5.5 9.2l2.3 2.3 4.7-4.8"/></svg>';
  var ICON_GRIP = '<svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" aria-hidden="true"><circle cx="2.5" cy="2" r="1.4"/><circle cx="7.5" cy="2" r="1.4"/><circle cx="2.5" cy="7" r="1.4"/><circle cx="7.5" cy="7" r="1.4"/><circle cx="2.5" cy="12" r="1.4"/><circle cx="7.5" cy="12" r="1.4"/></svg>';

  /* ---------- routing ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '') || 'works';
    var parts = h.split('/');
    $$('.tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === (parts[0] === 'appearance' ? 'appearance' : 'works')); });
    closeDrawer(true); closeModal();
    if (parts[0] === 'appearance') renderAppearance();
    else if (parts[0] === 'add') renderAdd();
    else if (parts[0] === 'work' && parts[1]) { renderWorks(); openDrawer(parts[1]); }
    else renderWorks();
    renderPubbar();
    $('#who').textContent = state.artist + ' · ' + state.domain;
  }
  window.addEventListener('hashchange', route);

  /* ---------- Works ---------- */
  function renderWorks() {
    var main = $('#main');
    $$('.ghost').forEach(function (g) { g.remove(); }); document.body.classList.remove('reordering');
    var count = state.works.length;
    main.innerHTML =
      '<div class="page-head"><h1>Works</h1><a class="btn sm" href="#add">Add a work</a></div>' +
      '<div class="page-sub"><span class="lede">' + esc(state.artist) + ' · ' + count + (count === 1 ? ' work' : ' works') +
'</span>' +
      '<div class="seg-wrap" role="group" aria-label="View"><button class="eyebrow seg" type="button" data-view="grid" aria-pressed="' + (state.view === 'grid') + '">Grid</button><button class="eyebrow seg" type="button" data-view="list" aria-pressed="' + (state.view === 'list') + '">List</button></div></div>' +
      filtersHtml() +
      (state.view === 'grid' ? gridHtml() : listHtml());
    $$('[data-filter]', main).forEach(function (b) { b.addEventListener('click', function () { state.filter = b.dataset.filter; save(); renderWorks(); }); });
    $$('.seg', main).forEach(function (b) { b.addEventListener('click', function () { state.view = b.dataset.view; save(); renderWorks(); }); });
    $$('[data-open]', main).forEach(function (el) { el.addEventListener('click', function () { location.hash = '#work/' + el.dataset.open; }); });
    if (!state.filter) wireReorder(main);
  }
  function shown() { return state.filter ? state.works.filter(function (x) { return x.cat === state.filter; }) : state.works; }
  function filtersHtml() {
    var counts = {}; state.works.forEach(function (x) { if (x.cat) counts[x.cat] = (counts[x.cat] || 0) + 1; });
    var used = CATS.filter(function (c) { return counts[c.id]; });
    if (!used.length) return orderNote();
    if (state.filter && !counts[state.filter]) state.filter = '';
    var chip = function (id, label, n) { return '<button type="button" class="eyebrow chip" data-filter="' + id + '" aria-pressed="' + (state.filter === id) + '">' + label + '<span class="n">' + n + '</span></button>'; };
    return '<div class="filters" role="group" aria-label="Category">' + chip('', 'All', state.works.length) + used.map(function (c) { return chip(c.id, c.name, counts[c.id]); }).join('') + '</div>' +
      orderNote();
  }
  function orderNote() {
    if (state.filter) return '<p class="filter-note">Showing ' + esc(catName(state.filter).toLowerCase()) + ' only. Choose All to change the hanging order.</p>';
    return '<p class="filter-note"><span class="grip-inline" aria-hidden="true">' + ICON_GRIP + '</span>Hold a handle to move a work. The order here is the order on your site.</p>';
  }
  function gridHtml() {
    if (!state.works.length) return '<div class="empty">No works yet. Add the first one — it takes a photo and two words.</div>';
    return '<div class="grid" id="grid">' + shown().map(function (x) {
      return '<div class="card' + (x.draft ? ' draft' : '') + '" data-id="' + esc(x.id) + '">' +
        '<button type="button" class="open" data-open="' + esc(x.id) + '">' +
        '<span class="thumb"><img src="' + esc(x.img) + '" alt="" loading="lazy"></span>' +
        '<span class="meta"><span class="title">' + esc(x.title) + '</span>' + priceHtml(x) + '</span></button>' +
        gripHtml(x) + '</div>';
    }).join('') + '</div>';
  }
  function gripHtml(x) {
    if (state.filter) return '';
    return '<button type="button" class="grip" data-grip="' + esc(x.id) + '" aria-label="Move ' + esc(x.title) + '. Hold and drag, or use the arrow keys." title="Hold to move">' + ICON_GRIP + '</button>';
  }
  function priceHtml(x) {
    if (x.draft) return '<span class="price">' + eur(x.price) + '<span class="eyebrow draft-lbl">Draft</span></span>';
    return '<span class="price">' + (x.sold ? '<span class="dot" title="Sold"></span><span class="sr">' : '<span>') + eur(x.price) + '</span></span>';
  }
  function listHtml() {
    return '<div class="list"><div class="list-head"><span class="eyebrow faint th-work">Work</span><span class="eyebrow faint col-wide">Year</span><span class="eyebrow faint col-wide">Category</span><span class="eyebrow faint col-wide">Medium</span><span class="eyebrow faint col-wide">Dimensions</span><span class="eyebrow faint col-wide">Series</span><span class="eyebrow faint right">Price</span><span class="eyebrow faint col-wide">On the wall</span><span></span></div>' +
      shown().map(function (x) {
        var st = x.draft ? '<span class="eyebrow draft-lbl">Draft</span>' : (x.sold ? '<span class="price"><span class="dot"></span>Sold</span>' : '<span class="price">Showing</span>');
        return '<div class="row" data-id="' + esc(x.id) + '"><button type="button" class="open" data-open="' + esc(x.id) + '">' +
          '<img src="' + esc(x.img) + '" alt="" loading="lazy">' +
          '<span class="rmain"><span class="rtitle">' + esc(x.title) + '</span><span class="rsub">' + esc([x.year, catName(x.cat), x.size].filter(Boolean).join(' · ')) + '</span></span>' +
          '<span class="col-wide">' + esc(x.year) + '</span><span class="col-wide">' + esc(catName(x.cat)) + '</span><span class="col-wide">' + esc(x.medium) + '</span><span class="col-wide">' + esc(x.size) + '</span><span class="col-wide">' + esc(x.series) + '</span>' +
          '<span class="rprice"><span class="price">' + (x.sold ? '<span class="dot" title="Sold"></span>' : '') + eur(x.price) + '</span>' + (x.draft ? '<span class="eyebrow draft-lbl">Draft</span>' : '') + '</span>' +
          '<span class="col-wide">' + st + '</span></button>' + gripHtml(x) + '</div>';
      }).join('') + '</div>';
  }
  function wireReorder(root) {
    var items = function () { return $$('.card, .row', root); };
    var commit = function () {
      var order = items().map(function (el) { return el.dataset.id; });
      state.works.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
      save(); renderPubbar();
    };
    var moveBy = function (el, delta) {
      var all = items(), i = all.indexOf(el), j = i + delta;
      if (j < 0 || j >= all.length) return;
      var ref = all[j];
      ref.parentNode.insertBefore(el, delta > 0 ? ref.nextSibling : ref);
      commit();
      var g = $('.grip', el); if (g) g.focus();
      el.scrollIntoView({ block: 'nearest' });
    };
    $$('.grip', root).forEach(function (grip) {
      var el = grip.closest('.card, .row');
      grip.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); moveBy(el, -1); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); moveBy(el, 1); }
      });
      grip.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        e.preventDefault(); try { grip.setPointerCapture(e.pointerId); } catch (err) {}
        var r = el.getBoundingClientRect(), moved = false, ghost = null, raf = null, last = null;
        var offX = e.clientX - r.left, offY = e.clientY - r.top;
        var startGhost = function () {
          ghost = el.cloneNode(true); ghost.className += ' ghost'; ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
          document.body.appendChild(ghost); el.classList.add('dragging'); document.body.classList.add('reordering');
        };
        var place = function (x, y) {
          ghost.style.transform = 'translate(' + (x - offX) + 'px,' + (y - offY) + 'px)';
          var under = document.elementFromPoint(x, y); var t = under && under.closest('.card, .row');
          if (!t || t === el || !root.contains(t)) return;
          var tr = t.getBoundingClientRect(), cx = tr.left + tr.width / 2, cy = tr.top + tr.height / 2;
          var before = t.classList.contains('row') ? y < cy : (y < cy - tr.height / 4) || (Math.abs(y - cy) <= tr.height / 4 && x < cx);
          t.parentNode.insertBefore(el, before ? t : t.nextSibling);
        };
        var tick = function () {
          raf = null; if (!last || !ghost) return;
          var edge = 90, dy = last.y < edge ? -(edge - last.y) / 6 : (last.y > innerHeight - edge - 120 ? (last.y - (innerHeight - edge - 120)) / 6 : 0);
          if (dy) { window.scrollBy(0, dy); raf = requestAnimationFrame(tick); }
        };
        var onMove = function (ev) {
          if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return;
          if (!moved) { moved = true; startGhost(); }
          last = { x: ev.clientX, y: ev.clientY }; place(ev.clientX, ev.clientY);
          if (!raf) raf = requestAnimationFrame(tick);
        };
        var done = false;
        var onUp = function () {
          if (done) return; done = true;
          grip.removeEventListener('pointermove', onMove);
          ['pointerup', 'pointercancel'].forEach(function (n) { grip.removeEventListener(n, onUp); window.removeEventListener(n, onUp, true); });
          window.removeEventListener('blur', onUp);
          if (raf) cancelAnimationFrame(raf);
          if (ghost) { ghost.remove(); el.classList.remove('dragging'); document.body.classList.remove('reordering'); commit(); }
        };
        grip.addEventListener('pointermove', onMove);
        ['pointerup', 'pointercancel'].forEach(function (n) { grip.addEventListener(n, onUp); window.addEventListener(n, onUp, true); });
        window.addEventListener('blur', onUp);
      });
    });
  }

  /* ---------- Drawer ---------- */
  function openDrawer(id) {
    var x = byId(id); if (!x) { location.hash = '#works'; return; }
    var d = $('#drawer'), v = $('#veil');
    var idx = state.works.indexOf(x) + 1;
    d.innerHTML =
      '<div class="handle"><span></span></div>' +
      '<div class="dhead"><span class="eyebrow faint" id="drawerTitle">Work · ' + idx + ' of ' + state.works.length + '</span>' +
      '<div style="display:flex;gap:22px;align-items:center"><button type="button" class="eyebrow" id="dDone" style="color:#f5f3ee;padding:6px 0">Done</button><button type="button" class="eyebrow" id="dClose" aria-label="Close" style="color:#a9a7a0;padding:6px">' + ICON_X + '</button></div></div>' +
      '<div class="dimg"><img src="' + esc(x.img) + '" alt="' + esc(x.title) + '"></div>' +
      '<div class="fields">' +
      f('Title', 'title', x.title, '') +
      '<div class="frow pair">' + fl('Year', 'year', x.year, ' inputmode="numeric"') + money('Price', 'price', x.price) + '</div>' +
      '<div class="frow pair">' + fl('Medium', 'medium', x.medium, ' class="fval sans"') + fl('Dimensions', 'size', x.size, ' class="fval sans"') + '</div>' +
      f('Series', 'series', x.series, ' class="fval sans"') +
      '<div class="frow"><span class="eyebrow flab" id="catLbl">Category</span><div class="chips" role="group" aria-labelledby="catLbl">' +
      CATS.map(function (c) { return '<button type="button" class="eyebrow chip" data-cat="' + c.id + '" aria-pressed="' + (x.cat === c.id) + '">' + c.name + '</button>'; }).join('') + '</div></div>' +
      '<label class="frow"><span class="eyebrow flab">Short description</span><textarea class="fval sans" rows="2" data-field="desc">' + esc(x.desc) + '</textarea></label>' +
      '<div class="sold-row"><div><div class="lbl">' + (x.sold ? '<span class="dot"></span>Sold' : 'Mark as sold') + '</div><div class="hint">' + (x.sold ? 'A red dot shows on your site. The price is hidden.' : 'Shows a red dot on your site and hides the price.') + '</div></div>' +
      '<button type="button" class="switch" role="switch" aria-checked="' + x.sold + '" aria-label="Mark as sold" id="dSold"><span></span></button></div>' +
      '</div>' +
      '<div class="dfoot"><span class="saved" id="dSaved">' + (x.draft ? 'Draft · not yet on your site' : 'Changes go live when you publish') + '</span><button type="button" class="textbtn" id="dRemove">Remove work</button></div>';
    d.hidden = false; v.hidden = false; document.body.style.overflow = 'hidden';
    $$('[data-field]', d).forEach(function (inp) {
      inp.addEventListener('input', function () {
        var k = inp.dataset.field, val = inp.value;
        if (k === 'price') { val = Number(String(val).replace(/[^\d.]/g, '')) || 0; }
        if (k === 'year') { val = String(val).replace(/[^\d]/g, ''); }
        x[k] = val; save(); $('#dSaved').textContent = 'Saved'; renderPubbar();
      });
      inp.addEventListener('change', function () { renderWorks(); });
    });
    $$('[data-cat]', d).forEach(function (b) { b.addEventListener('click', function () {
      x.cat = x.cat === b.dataset.cat ? '' : b.dataset.cat; save();
      $$('[data-cat]', d).forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.cat === x.cat); });
      $('#dSaved').textContent = 'Saved'; renderWorks();
    }); });
    $('#dSold').addEventListener('click', function () { x.sold = !x.sold; save(); renderWorks(); renderPubbar(); openDrawer(id); $('#dSold').focus(); });
    $('#dDone').addEventListener('click', function () { history.length > 1 ? history.back() : (location.hash = '#works'); });
    $('#dClose').addEventListener('click', function () { history.length > 1 ? history.back() : (location.hash = '#works'); });
    $('#dRemove').addEventListener('click', function () {
      if (!confirm('Remove "' + x.title + '" from the studio? It comes off your site when you next publish.')) return;
      state.works = state.works.filter(function (y) { return y !== x; }); save(); location.hash = '#works'; toast('Removed ' + x.title);
    });
    v.onclick = function () { history.length > 1 ? history.back() : (location.hash = '#works'); };
    if (!/#work\//.test(location.hash)) return;
    setTimeout(function () { var t = $('#dDone'); if (t) t.focus(); }, 30);
  }
  function f(label, key, val, attrs) { return '<label class="frow"><span class="eyebrow flab">' + label + '</span><input' + (attrs.indexOf('class=') < 0 ? ' class="fval"' : '') + attrs + ' data-field="' + key + '" value="' + esc(val) + '"></label>'; }
  function fl(label, key, val, attrs) { return '<label><span class="eyebrow flab">' + label + '</span><input' + (attrs.indexOf('class=') < 0 ? ' class="fval"' : '') + attrs + ' data-field="' + key + '" value="' + esc(val) + '"></label>'; }
  function money(label, key, val) { return '<label><span class="eyebrow flab">' + label + '</span><span class="money-wrap"><span class="cur">€</span><input class="fval money" inputmode="decimal" data-field="' + key + '" value="' + esc(Number(val || 0).toLocaleString('en-IE')) + '"></span></label>'; }
  function closeDrawer(silent) { var d = $('#drawer'); if (d.hidden) return; d.hidden = true; $('#veil').hidden = true; document.body.style.overflow = ''; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (!$('#drawer').hidden) { history.length > 1 ? history.back() : (location.hash = '#works'); } } });

  /* ---------- Add a work ---------- */
  function renderAdd() {
    var a = state.add || (state.add = { step: 1, photo: null, title: '', price: '' });
    var main = $('#main');
    var head = function (n, h1) { return '<div class="page-head"><span class="eyebrow brass">Add a work · Step ' + n + ' of 3</span><a class="eyebrow" href="#works" style="color:#a9a7a0;padding:6px 0">Cancel</a></div><h1 style="margin-top:22px">' + h1 + '</h1>'; };
    if (a.step === 1) {
      main.innerHTML = '<div class="add">' + head(1, 'Frame the painting') +
        '<div class="stage finder drop" id="drop"><img class="finder-bg" src="img/studio-valencia.jpg" alt="">' +
        '<div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<div class="finder-copy"><span class="serif">Point the camera at the painting</span><p>Fill the frame, keep it square-on. We find the edges and straighten it.</p>' +
        (isDesktop() ? '<p>On a computer, drop a photo here or choose one below.</p>' : '') + '</div></div>' +
        '<div class="shutter-row"><button type="button" class="eyebrow textbtn" id="pickLib">Photos</button><button type="button" class="shutter" id="shutter" aria-label="Take the photo"><span></span></button><button type="button" class="eyebrow textbtn r" id="sample">Use a sample</button></div>' +
        '<p class="hint">Not quite ready? Take the photo now, name it later.</p></div>';
      $('#shutter').addEventListener('click', function () { openPicker(true); });
      $('#pickLib').addEventListener('click', function () { openPicker(false); });
      $('#sample').addEventListener('click', function () { gotPhoto('img/golden-day.webp', 'Golden Day', 980); });
      var drop = $('#drop');
      drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over'); });
      drop.addEventListener('dragleave', function () { drop.classList.remove('over'); });
      drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); });
    } else if (a.step === 2) {
      main.innerHTML = '<div class="add">' + head(2, 'Looks right?') +
        '<div class="stage"><img src="' + a.photo + '" alt="Your photo, straightened"><div class="corners frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>' +
        '<div class="note">' + ICON_OK + '<div><b>We’ll handle colour and sizing</b><span>Straightened, cleaned and matched to the original before it goes on your site.</span></div></div>' +
        '<div class="add-actions"><button type="button" class="btn" id="retake">Retake</button><button type="button" class="btn fill" id="usePhoto">Use this photo</button></div></div>';
      $('#retake').addEventListener('click', function () { a.step = 1; a.photo = null; save(); renderAdd(); });
      $('#usePhoto').addEventListener('click', function () { a.step = 3; save(); renderAdd(); });
    } else {
      main.innerHTML = '<div class="add">' + head(3, 'Just two things') +
        '<div class="photo-ready"><img src="' + a.photo + '" alt=""><div><span class="eyebrow faint">Photo ready</span><span>Year, size and medium can wait. Add them later from Works.</span></div></div>' +
        '<form id="addForm" class="fields big" style="padding:22px 0 0">' +
        '<label class="frow" style="padding:16px 0"><span class="eyebrow flab">Title</span><input class="fval" id="aTitle" placeholder="Untitled" value="' + esc(a.title) + '" autocomplete="off"></label>' +
        '<label class="frow" style="padding:16px 0"><span class="eyebrow flab">Price</span><span class="money-wrap"><span class="cur">€</span><input class="fval money" id="aPrice" placeholder="0" inputmode="decimal" value="' + esc(a.price) + '"></span></label>' +
        '<div class="add-actions" style="flex-direction:column;align-items:center;gap:12px"><button type="submit" class="btn fill" style="width:100%">Save as draft</button><span class="hint" style="margin:0">Drafts wait in the back room until you publish.</span></div></form></div>';
      $('#aTitle').addEventListener('input', function (e) { a.title = e.target.value; });
      $('#aPrice').addEventListener('input', function (e) { a.price = e.target.value; });
      $('#addForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var title = (a.title || '').trim() || 'Untitled';
        var id = slug(title) || 'work'; var base = id, n = 2; while (byId(id)) id = base + '-' + (n++);
        state.works.unshift({ id: id, title: title, img: a.photo, year: new Date().getFullYear(), price: Number(String(a.price).replace(/[^\d.]/g, '')) || 0, medium: '', size: '', series: '', cat: '', desc: '', sold: false, draft: true });
        state.add = null; save(); location.hash = '#works'; toast('Saved as a draft');
      });
      setTimeout(function () { $('#aTitle').focus(); }, 30);
    }
  }
  function openPicker(camera) {
    var inp = $('#photoInput');
    if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
    inp.value = ''; inp.click();
  }
  $('#photoInput').addEventListener('change', function (e) { if (e.target.files[0]) readFile(e.target.files[0]); });
  function readFile(file) {
    if (!/^image\//.test(file.type)) { toast('That is not a photo'); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      // "We'll handle sizing": downscale to 1400px on the long edge so the draft stays light on the phone.
      var max = 1400, s = Math.min(1, max / Math.max(img.width, img.height));
      var c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      gotPhoto(c.toDataURL('image/jpeg', 0.86), '', '');
    };
    img.onerror = function () { toast('Could not read that photo'); };
    img.src = url;
  }
  function gotPhoto(src, title, price) { state.add = { step: 2, photo: src, title: title || '', price: price || '' }; save(); renderAdd(); window.scrollTo(0, 0); }

  /* ---------- Appearance ---------- */
  function renderAppearance() {
    var main = $('#main');
    main.innerHTML = '<div class="app-cols"><div>' +
      '<div class="page-head"><h1>Appearance</h1></div><p class="lede muted" style="margin:10px 0 0;font-size:14px;max-width:32ch">Choose how your site is set. Nothing to build — just pick.</p>' +
      '<div class="preview-wrap mobile-only" id="pvMobile"></div>' +
      '<div class="section"><div class="section-head"><span class="eyebrow">Type</span><span>Four pairings</span></div><div class="swatches" id="pairs">' +
      PAIRS.map(function (p) { return '<button type="button" class="swatch" data-pair="' + p.id + '" aria-pressed="' + (p.id === state.appearance.pair) + '"><span class="aa" style="font-family:' + p.serif + ';font-weight:' + p.w + '">Aa</span><span class="n1" style="font-family:' + p.serif + ';font-weight:' + p.w + '">' + p.serifName + '</span><span class="n2" style="font-family:' + p.sans + '">with ' + p.sansName + '</span></button>'; }).join('') + '</div></div>' +
      '<div class="section"><div class="section-head"><span class="eyebrow">Palette</span><span>Four palettes</span></div><div class="swatches" id="pals">' +
      PALS.map(function (c) { return '<button type="button" class="swatch pal" data-pal="' + c.id + '" aria-pressed="' + (c.id === state.appearance.pal) + '"><span class="chipbox" style="background:' + c.bg + ';border-color:' + c.line + '"><span class="aa" style="color:' + c.ink + '">Aa</span><span class="chips"><i style="background:' + c.ink + '"></i><i style="background:' + c.accent + '"></i></span></span><span class="pname"><span class="n1 serif">' + c.name + '</span><span class="n2">' + c.note + '</span></span></button>'; }).join('') + '</div></div>' +
      '<div class="designed"><span class="dot"></span>Every combination is designed by Saora.</div>' +
      '</div><div class="preview-wrap desktop-only" id="pvDesk"></div></div>';
    $$('[data-pair]', main).forEach(function (b) { b.addEventListener('click', function () { state.appearance.pair = b.dataset.pair; save(); renderAppearance(); renderPubbar(); }); });
    $$('[data-pal]', main).forEach(function (b) { b.addEventListener('click', function () { state.appearance.pal = b.dataset.pal; save(); renderAppearance(); renderPubbar(); }); });
    var pv = '<div class="preview-head"><span class="eyebrow faint">Your site · live preview</span><span>' + esc(state.domain) + '</span></div>' + siteHtml('site', isDesktop() ? 4 : 3);
    if (isDesktop()) { $('#pvDesk').innerHTML = pv; $('#pvMobile').remove(); } else { $('#pvMobile').innerHTML = pv; $('#pvDesk').remove(); }
  }
  function siteHtml(cls, n) {
    var p = pair(), c = pal();
    var works = state.works.filter(function (x) { return !x.draft; }).slice(0, n || 99);
    return '<div class="' + cls + '" style="background:' + c.bg + ';color:' + c.ink + ';font-family:' + p.sans + '">' +
      '<div class="snav"><span class="sname" style="font-family:' + p.serif + ';font-weight:' + p.w + '">' + esc(state.artist) + '</span><span class="slinks" style="color:' + c.muted + '">Works · Exhibitions · About</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="slabel" style="color:' + c.accent + '">Recent works</span><span class="shead" style="font-family:' + p.serif + ';font-weight:' + p.w + '">Paintings from the Valencia studio</span></div>' +
      '<div class="sgrid">' + works.map(function (x) {
        return '<div><img src="' + esc(x.img) + '" alt="' + esc(x.title) + '"><span class="st" style="font-family:' + p.serif + ';font-weight:' + p.w + '">' + esc(x.title) + '</span><span class="sp" style="color:' + c.muted + '">' + (x.sold ? '<span class="dot"></span>Sold' : eur(x.price)) + '</span></div>';
      }).join('') + '</div>' +
      (cls === 'wall-site' ? '<div class="sfoot" style="border-color:' + c.line + ';color:' + c.muted + '"><span>See all works</span><span>Site by Saora</span></div>' : '') +
      '</div>';
  }

  /* ---------- Publish bar, preview, publish ---------- */
  function renderPubbar() {
    var p = pending();
    $('#pubLine').textContent = p.length ? p.join(' · ') : 'No changes';
    $('#pubSub').textContent = p.length ? 'Not yet on your site' : 'Your site is up to date';
    $('#btnPublish').disabled = !p.length;
  }
  $('#btnPreview').addEventListener('click', function () {
    var m = $('#modal');
    m.innerHTML = '<div class="wall"><div class="wall-bar"><span class="eyebrow">Preview · how the wall will look</span><button type="button" class="eyebrow textbtn" id="mClose">' + ICON_X + '&nbsp; Close</button></div><div class="wall-site" id="wallSite"></div></div>';
    var c = pal(); $('#wallSite').outerHTML = siteHtml('wall-site'); $('.wall', m).style.background = c.bg;
    m.hidden = false; document.body.style.overflow = 'hidden';
    $('#mClose').addEventListener('click', closeModal); $('#mClose').focus();
  });
  function closeModal() { var m = $('#modal'); if (m.hidden) return; m.hidden = true; if ($('#drawer').hidden) document.body.style.overflow = ''; }
  $('#btnPublish').addEventListener('click', function () {
    var b = this; if (b.disabled) return; b.classList.add('busy'); b.disabled = true;
    setTimeout(function () {
      state.works.forEach(function (x) { x.draft = false; });
      state.live = snapshot(state.works, state.appearance);
      save(); b.classList.remove('busy'); renderPubbar(); route(); toast('Published · your site is up to date');
    }, 900);
  });

  /* ---------- boot ---------- */
  var mq = window.matchMedia('(min-width: 1080px)'); var lastDesk = mq.matches;
  window.addEventListener('resize', function () { if (mq.matches !== lastDesk) { lastDesk = mq.matches; route(); } });
  route();
  window.SaoraStudio = { reset: function () { localStorage.removeItem(KEY); location.reload(); } };
})();
