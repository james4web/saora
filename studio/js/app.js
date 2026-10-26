/* Saora Studio — UI.
   Talks only to window.SaoraStore (js/store.js). Updates are optimistic: the screen changes at once,
   the store call follows, and a failed save puts the change back with a plain-words message. */
(function () {
  'use strict';

  var store = window.SaoraStore;
  var S = null;                       // the studio as the UI sees it
  var ui = loadUi();                  // per-device preferences (view)
  var add = null;                     // add-a-work flow state
  var pub = 'idle';                   // idle | publishing | published
  var pubSlow = false;                // published, but the site hadn't caught up yet
  var lastFocus = null;

  /* ---------- tiny helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cur() { return window.SaoraI18n ? SaoraI18n.symbol() : '€'; }
  function eur(n) { return window.SaoraI18n ? SaoraI18n.money(n) : '€' + Number(n || 0).toLocaleString('en-IE', { maximumFractionDigits: 0 }); }
  function num(v) { return Number(String(v).replace(/[^\d.]/g, '')) || 0; }
  function byId(id) { for (var i = 0; i < S.works.length; i++) if (S.works[i].id === id) return S.works[i]; return null; }
  function isDesktop() { return matchMedia('(min-width: 1080px)').matches; }
  function loadUi() { try { return JSON.parse(localStorage.getItem('saora-studio-ui')) || { view: 'grid' }; } catch (e) { return { view: 'grid' }; } }
  function saveUi() { try { localStorage.setItem('saora-studio-ui', JSON.stringify(ui)); } catch (e) {} }
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2600); }
  function saveFailed() {
    var e = store.lastError && store.lastError();
    if (e && e.status === 409) {
      // Another device (or a second tab) saved first. The store now holds that version; show it.
      toast('Your studio was changed on another device. It now shows the latest version.');
      setTimeout(function () { reload(); }, 50);
      return;
    }
    toast('Couldn’t save that change. Check your connection and try again.');
  }

  var I = {
    plus: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    grip: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></svg>',
    grid: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5"/><rect x="13.5" y="4" width="6.5" height="6.5"/><rect x="4" y="13.5" width="6.5" height="6.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5"/></svg>',
    list: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    x: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19"/></svg>',
    fwd: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19"/></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17 L19 7"/></svg>',
    camera: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8 H8 L9.5 6 H14.5 L16 8 H20 V18 H4 Z"/><circle cx="12" cy="13" r="3.2"/></svg>',
    photos: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="14"/><path d="M4 16 L9 11 L13 15 L16 12 L20 16"/></svg>',
    chev: '<svg class="ico chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10 L12 15 L17 10"/></svg>',
    eyeOff: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12 C5.5 7.5 8.5 5.5 12 5.5 C15.5 5.5 18.5 7.5 21 12 C18.5 16.5 15.5 18.5 12 18.5 C8.5 18.5 5.5 16.5 3 12 Z"/><circle cx="12" cy="12" r="2.8"/><path d="M4 20 L20 4"/></svg>',
    eye: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12 C5.5 7.5 8.5 5.5 12 5.5 C15.5 5.5 18.5 7.5 21 12 C18.5 16.5 15.5 18.5 12 18.5 C8.5 18.5 5.5 16.5 3 12 Z"/><circle cx="12" cy="12" r="2.8"/></svg>',
    crop: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3 V17 H21 M3 7 H17 V21"/></svg>',
    alert: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.2v.1"/></svg>'
  };

  /* ---------- routing ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '') || 'works';
    var p = h.split('/');
    var page = p[0];
    document.body.classList.toggle('add-mode', page === 'add');
    $$('.tab').forEach(function (t) {
      var on = t.dataset.tab === (page === 'appearance' || page === 'about' ? page : 'works');
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    var wasWork = !$('#drawer').hidden;
    if (page !== 'work') closeDrawer();
    // new page starts at the top; opening/closing a work keeps your place in the grid
    if (page !== 'work' && !(wasWork && page === 'works')) scrollTo(0, 0);
    closeModal();
    if (page === 'appearance') renderAppearance();
    else if (page === 'about') renderAbout();
    else if (page === 'signin') renderSignin();
    else if (page === 'add') renderAdd();
    else if (page === 'rehang') renderRehang();
    else if (page === 'work' && p[1]) { if (!$('#main .works-page')) renderWorks(); openDrawer(decodeURIComponent(p[1])); }
    else renderWorks();
    renderPubbar();
  }
  window.addEventListener('hashchange', route);
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function closeToWorks() { go('#works'); }

  /* When the Studio and the site speak different languages, say which language the site's words are in. */
  function langNudge() {
    var site = (S && S.siteLang) || 'en', ui = window.SaoraI18n ? SaoraI18n.lang : 'en';
    if (site === ui) return '';
    return '<p class="lang-nudge">' + (site === 'es' ? 'Your site is in Spanish, so write these words in Spanish.' : 'Your site is in English, so write these words in English.') + '</p>';
  }

  /* ---------- Works ---------- */
  function countLine() { var n = S.works.length; return esc(S.artist) + ' · ' + n + (n === 1 ? ' work' : ' works'); }

  /* Filters: what's shown on the Works tab. Kept for this visit only, so the artist never comes back to a
     tab that seems to be missing works. Rehanging needs the whole show, so it's off while a filter is on. */
  var wf = { status: 'all', series: '' };
  var WF = [['all', 'All', 'Todas'], ['sale', 'For sale', 'En venta'], ['sold', 'Sold', 'Vendidas'], ['hidden', 'Hidden', 'Ocultas']];
  function wfStatus(x, st) {
    if (st === 'sale') return !x.sold && !x.nfs && !x.hidden;
    if (st === 'sold') return !!x.sold;
    if (st === 'hidden') return !!x.hidden;
    return true;
  }
  function wfMatch(x) { return (!wf.series || x.series === wf.series) && wfStatus(x, wf.status); }
  function isFiltered() { return wf.status !== 'all' || !!wf.series; }
  function shownWorks() { return S.works.filter(wfMatch); }
  function place(x) { var n = S.works.indexOf(x) + 1; return n < 10 ? '0' + n : String(n); }

  function renderWorks() {
    var main = $('#main');
    if (!S.works.length) { renderEmpty(); return; }
    var desk = isDesktop(), series = store.series();
    if (wf.series && series.indexOf(wf.series) < 0) wf.series = '';
    var inSeries = S.works.filter(function (x) { return !wf.series || x.series === wf.series; });
    var list = shownWorks(), filtered = isFiltered();
    main.innerHTML =
      '<div class="works-page' + (filtered ? ' is-filtered' : '') + '">' +
      '<div class="head"><span class="micro">' + countLine() + '</span><h1>Works</h1>' +
      '<p>' + (desk ? 'Hang the show. Drag works into the order visitors will see them on your site.' : 'In the order they hang on your site.') + '</p></div>' +
      '<div class="toolbar mob-only"><div class="left">' +
      '<a class="btn outline" href="#add"><span class="plus">' + I.plus + '</span>Add a work</a>' +
      '<a class="rehang-btn" href="#rehang">' + I.grip + 'Rehang</a>' +
      '</div></div>' +
      '<div class="wbar"><div class="wpills" role="group" aria-label="Show">' + WF.map(function (f) {
        var n = inSeries.filter(function (x) { return wfStatus(x, f[0]); }).length;
        return '<button type="button" class="wpill" data-wf="' + f[0] + '" aria-pressed="' + (wf.status === f[0]) + '"><span data-es="' + f[2] + '">' + f[1] + '</span><span class="c">' + n + '</span></button>';
      }).join('') + '</div>' +
      '<div class="wbar-end">' +
      (series.length ? '<label class="sr" for="wfSeries">Series</label><div class="selwrap wsel"><select id="wfSeries"><option value="">All series</option>' +
        series.map(function (x) { return '<option translate="no"' + (x === wf.series ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' + I.chev + '</div>' : '') +
      '<div class="viewtoggle" role="group" aria-label="View">' +
      '<button type="button" data-view="grid" aria-label="Grid view" aria-pressed="' + (ui.view === 'grid') + '">' + I.grid + '</button>' +
      '<button type="button" data-view="list" aria-label="List view" aria-pressed="' + (ui.view === 'list') + '">' + I.list + '</button>' +
      '</div></div></div>' +
      (filtered
        ? '<p class="whint">' + list.length + ' of ' + S.works.length + ' shown. <button type="button" class="textbtn" id="wfClear">Show all works</button></p>'
        : (desk ? '<p class="whint">' + I.grip + 'Drag a work by its handle to rehang it. Numbers show its place on your site.</p>' : '')) +
      (list.length ? (ui.view === 'list' ? listHtml(false, list) : gridHtml(list)) : '<p class="ab-empty wnone">No works here.</p>') +
      '</div>';
    $$('[data-view]', main).forEach(function (b) { b.addEventListener('click', function () { ui.view = b.dataset.view; saveUi(); renderWorks(); }); });
    $$('[data-wf]', main).forEach(function (b) { b.addEventListener('click', function () { wf.status = b.dataset.wf; renderWorks(); var n = $('[data-wf="' + wf.status + '"]'); if (n) n.focus(); }); });
    var ss = $('#wfSeries', main); if (ss) ss.addEventListener('change', function () { wf.series = ss.value; renderWorks(); var n = $('#wfSeries'); if (n) n.focus(); });
    var cl = $('#wfClear', main); if (cl) cl.addEventListener('click', function () { wf = { status: 'all', series: '' }; renderWorks(); var n = $('[data-wf="all"]'); if (n) n.focus(); });
    $$('[data-open]', main).forEach(function (b) { b.addEventListener('click', function () { lastFocus = b; go('#work/' + encodeURIComponent(b.dataset.open)); }); });
    if (desk && !filtered) wireReorder($('.grid, .list', main));
  }

  function statusHtml(x) {
    if (x.hidden) return '<span class="micro">Hidden</span>';
    if (x.draft) return '<span class="micro tag-draft">Draft</span>';
    if (x.sold) return '<span class="sold">Sold</span>';
    return '';
  }
  function cls(x) { return (x.draft ? ' draft' : '') + (x.hidden ? ' is-hidden' : ''); }
  function alt(x) { return esc(x.title + (x.medium ? ', ' + x.medium.toLowerCase() : '')); }

  function gridHtml(list) {
    return '<div class="grid" id="grid">' + (list || S.works).map(function (x) {
      return '<div class="card' + cls(x) + '" data-id="' + esc(x.id) + '">' +
        '<button type="button" class="open" data-open="' + esc(x.id) + '" aria-label="' + esc(x.title) + ', edit">' +
        '<span class="frame"><span class="num" aria-hidden="true">' + place(x) + '</span><img src="' + esc(x.thumb || x.img) + '" alt="' + alt(x) + '" loading="lazy"></span>' +
        '<span class="cap"><span class="t" translate="no">' + esc(x.title) + '</span><span class="m"><span>' + (x.nfs ? 'Not for sale' : eur(x.price)) + '</span>' + statusHtml(x) + '</span></span>' +
        '</button>' +
        '<button type="button" class="grip" data-grip aria-label="Move ' + esc(x.title) + '. Drag, or use the arrow keys.">' + I.grip + '</button>' +
        '<span class="grip-hint micro" aria-hidden="true">Drag to rehang</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function listHtml(rehang, list) {
    return '<div class="list' + (rehang ? ' rehang-list' : '') + '" id="list">' +
      (rehang ? '' : '<div class="list-head"><span class="micro">Work</span><span class="micro">Price</span></div>') +
      (list || S.works).map(function (x) {
        var sub = [x.year, x.series].filter(Boolean).join(' · ');
        var st = x.hidden ? '<span class="micro">Hidden</span>' : x.draft ? '<span class="micro tag-draft">Draft</span>' : x.sold ? '<span class="sold">Sold</span>' : x.nfs ? '<span class="st">Not for sale</span>' : '<span class="st">Available</span>';
        var inner = (rehang ? '' : '<span class="lnum" aria-hidden="true">' + place(x) + '</span>') + '<span class="mini"><img src="' + esc(x.thumb || x.img) + '" alt="" loading="lazy"></span>' +
          '<span class="rmain"><span class="rt" translate="no">' + esc(x.title) + '</span><span class="micro" translate="no">' + esc(sub) + '</span></span>';
        if (rehang) {
          return '<div class="row' + cls(x) + '" data-id="' + esc(x.id) + '">' + inner +
            '<span class="micro moving-lbl" hidden>Moving</span>' +
            '<button type="button" class="grip" data-grip aria-label="Move ' + esc(x.title) + '. Drag, or use the arrow keys.">' + I.grip + '</button></div>';
        }
        return '<div class="row' + cls(x) + '" data-id="' + esc(x.id) + '">' +
          '<button type="button" class="grip lgrip" data-grip aria-label="Move ' + esc(x.title) + '. Drag, or use the arrow keys.">' + I.grip + '</button>' +
          '<button type="button" class="open" data-open="' + esc(x.id) + '" aria-label="' + esc(x.title) + ', edit">' + inner +
          '<span class="rend"><span class="p">' + (x.nfs ? '—' : eur(x.price)) + '</span>' + st + '</span></button></div>';
      }).join('') + '</div>';
  }

  function renderRehang() {
    var main = $('#main');
    main.innerHTML =
      '<div class="rehang">' +
      '<div class="head"><span class="micro">Rehang the show</span>' +
      '<div class="row-end"><h1>Works</h1><a class="btn fill" href="#works" style="padding:0 24px;font-size:15px">Done</a></div>' +
      '<p>Drag a work by its handle. This is the order visitors see on your site.</p></div>' +
      listHtml(true) + '</div>';
    wireReorder($('#list', main));
  }

  function renderEmpty() {
    $('#main').innerHTML =
      '<div class="empty"><span class="micro">Your studio</span><h1>Welcome, ' + esc(S.artist) + '</h1>' +
      '<p>This is where your works are kept, labelled and priced before they hang on your site.</p>' +
      '<div class="empty-frames" aria-hidden="true"><span></span><span></span></div>' +
      '<a class="btn fill first" href="#add">' + I.camera + 'Add your first work</a>' +
      '<p class="note">Photograph a painting. We’ll size it for your site.</p></div>';
  }

  /* Drag to rehang: pointer (touch + mouse) with a ghost and live reflow, plus arrow keys on the handle.
     The dragged item stays in the list as the drop slot; its neighbours slide (FLIP) to open the gap. */
  function wireReorder(root) {
    if (!root) return;
    var items = function () { return $$('[data-id]', root); };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Where an item sits in the layout, ignoring any slide animation in progress (keeps hit-testing steady).
    var home = function (n) {
      var r = n.getBoundingClientRect(), m = new DOMMatrixReadOnly(getComputedStyle(n).transform);
      return { left: r.left - m.m41, top: r.top - m.m42, width: r.width, height: r.height };
    };
    var slide = function (moving, mutate) {
      var all = items(), was = all.map(home);
      mutate();
      if (reduce) return;
      all.forEach(function (n, i) {
        if (n === moving) return;
        var now = home(n), dx = was[i].left - now.left, dy = was[i].top - now.top;
        if (!dx && !dy) return;
        n.style.transition = 'none';
        n.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        n.getBoundingClientRect(); // commit the start position
        n.style.transition = 'transform 200ms cubic-bezier(0.2, 0.7, 0.3, 1)';
        n.style.transform = '';
        n.addEventListener('transitionend', function end() { n.style.transition = ''; n.removeEventListener('transitionend', end); });
      });
    };
    var commit = function () {
      var ids = items().map(function (el) { return el.dataset.id; });
      S.works.sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); });
      items().forEach(function (el) { var n = $('.num, .lnum', el); if (n) n.textContent = place(byId(el.dataset.id)); });
      renderPubbar();
      store.reorder(ids).catch(function () { saveFailed(); reload(); });
    };
    var moveBy = function (el, d) {
      var all = items(), i = all.indexOf(el), j = i + d;
      if (j < 0 || j >= all.length) return;
      var ref = all[j];
      slide(el, function () { ref.parentNode.insertBefore(el, d > 0 ? ref.nextSibling : ref); });
      commit(); var g = $('[data-grip]', el); if (g) g.focus(); el.scrollIntoView({ block: 'nearest' });
    };
    $$('[data-grip]', root).forEach(function (grip) {
      var el = grip.closest('[data-id]');
      grip.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); moveBy(el, -1); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); moveBy(el, 1); }
      });
      grip.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        e.preventDefault();
        var r = el.getBoundingClientRect(), moved = false, ghost = null, raf = null, last = null;
        var offX = e.clientX - r.left, offY = e.clientY - r.top;
        var lbl = $('.moving-lbl', el);
        var start = function () {
          ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
          document.body.appendChild(ghost); el.classList.add('dragging'); document.body.classList.add('reordering');
          if (lbl) lbl.hidden = false;
        };
        var place = function (x, y) {
          ghost.style.transform = 'translate(' + (x - offX) + 'px,' + (y - offY) + 'px)';
          var t = null, tr = null;
          items().some(function (n) {
            if (n === el) return false;
            var h = home(n);
            if (x >= h.left && x <= h.left + h.width && y >= h.top && y <= h.top + h.height) { t = n; tr = h; return true; }
            return false;
          });
          if (!t) return;
          var cx = tr.left + tr.width / 2, cy = tr.top + tr.height / 2;
          var before = t.classList.contains('row') ? y < cy : (y < cy - tr.height / 4) || (Math.abs(y - cy) <= tr.height / 4 && x < cx);
          var ref = before ? t : t.nextSibling;
          if (ref === el || ref === el.nextSibling) return; // already in that slot
          slide(el, function () { t.parentNode.insertBefore(el, ref); });
        };
        var tick = function () {
          raf = null; if (!last || !ghost) return;
          var edge = 90, dy = last.y < edge ? -(edge - last.y) / 6 : (last.y > innerHeight - edge - 100 ? (last.y - (innerHeight - edge - 100)) / 6 : 0);
          if (dy) { scrollBy(0, dy); raf = requestAnimationFrame(tick); }
        };
        var onMove = function (ev) {
          if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return;
          if (!moved) { moved = true; start(); }
          last = { x: ev.clientX, y: ev.clientY }; place(ev.clientX, ev.clientY);
          if (!raf) raf = requestAnimationFrame(tick);
        };
        var done = false;
        var onUp = function () {
          if (done) return; done = true;
          removeEventListener('pointermove', onMove, true);
          ['pointerup', 'pointercancel'].forEach(function (n) { removeEventListener(n, onUp, true); });
          if (raf) cancelAnimationFrame(raf);
          if (ghost) { ghost.remove(); el.classList.remove('dragging'); document.body.classList.remove('reordering'); if (lbl) lbl.hidden = true; commit(); }
        };
        // Listen on the window, not the handle: moving the item in the page makes the browser drop the
        // handle's pointer capture, which froze the drag mid-way.
        addEventListener('pointermove', onMove, true);
        ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, onUp, true); });
      });
    });
  }

  /* ---------- Work drawer ---------- */
  function openDrawer(id) {
    var x = byId(id); if (!x) { closeToWorks(); return; }
    var d = $('#drawer'), v = $('#veil');
    var live = S.live.works[x.id];
    var nav = isFiltered() && wfMatch(x) ? shownWorks() : S.works, at = nav.indexOf(x);
    var prev = nav[at - 1], next = nav[at + 1];
    var state = x.draft ? ' · Draft' : x.hidden ? ' · Hidden' : '';
    var series = store.series();
    var sel = function (st) { return '<button type="button" data-st="' + st[0] + '" aria-pressed="' + (saleOf(x) === st[0]) + '"><span data-es="' + st[2] + '">' + st[1] + '</span></button>'; };
    d.innerHTML =
      '<div class="dhead"><span class="micro" id="drawerTitle">Work ' + (S.works.indexOf(x) + 1) + ' of ' + S.works.length + state + '</span><div class="dnav">' +
      '<button type="button" class="iconbtn" id="dPrev" aria-label="Previous work"' + (prev ? '' : ' disabled') + '>' + I.back + '</button>' +
      '<button type="button" class="iconbtn" id="dNext" aria-label="Next work"' + (next ? '' : ' disabled') + '>' + I.fwd + '</button>' +
      '<button type="button" class="iconbtn" id="dClose" aria-label="Close">' + I.x + '</button></div></div>' +
      langNudge() +
      '<div class="dimg"><img id="dImg" src="' + esc(x.img) + '" alt="' + alt(x) + '"></div>' +
      '<div class="dimg-acts"><button type="button" class="btn" id="dCrop">' + I.crop + 'Adjust crop</button><button type="button" class="btn" id="dReplace">' + I.camera + 'Replace photo</button></div>' +
      viewsHtml(x) +
      '<section class="dsec" aria-labelledby="dsDetails"><h3 class="micro" id="dsDetails">Details</h3><div class="ab2-grid">' +
      fld('Title', '<input class="ab-field dtitle" id="f-title" data-f="title" value="' + esc(x.title) + '" autocomplete="off">', 'f-title', 'wide') +
      fld('Year', '<input class="ab-field" id="f-year" data-f="year" inputmode="numeric" value="' + esc(x.year) + '">', 'f-year') +
      fld('Size', '<input class="ab-field" id="f-size" data-f="size" value="' + esc(x.size) + '" placeholder="80 × 100 cm">', 'f-size') +
      fld('Medium', '<input class="ab-field" id="f-medium" data-f="medium" value="' + esc(x.medium) + '" placeholder="Oil on canvas">', 'f-medium', 'wide') +
      '</div></section>' +
      '<section class="dsec" aria-labelledby="dsSale"><h3 class="micro" id="dsSale">Sale</h3>' +
      '<div class="ab2-f"><span class="flab" id="stL">Status</span><div class="crop-seg" id="dStatus" role="group" aria-labelledby="stL">' +
      [['sale', 'For sale', 'En venta'], ['sold', 'Sold', 'Vendida'], ['nfs', 'Not for sale', 'No a la venta']].map(sel).join('') + '</div>' +
      '<p class="ab-hint" id="stNote">' + saleNote(x) + '</p></div>' +
      '<div class="ab2-grid">' +
      '<div class="ab2-f" id="priceF"' + (x.nfs ? ' hidden' : '') + '><label for="f-price">Price</label><div class="money' + (live && live.price !== x.price ? ' changed' : '') + '" id="moneyWrap">' +
      '<div class="box"><span class="cur" aria-hidden="true">' + cur() + '</span><input id="f-price" data-f="price" inputmode="decimal" aria-describedby="f-was" value="' + esc(Number(x.price || 0).toLocaleString('en-IE')) + '"></div>' +
      '<span class="was" id="f-was">' + wasLine(x) + '</span></div></div>' +
      fld('Edition <span class="ab2-opt">prints only</span>', '<input class="ab-field" id="f-edition" data-f="edition" value="' + esc(x.edition || '') + '" placeholder="1/20">', 'f-edition') +
      '</div></section>' +
      '<section class="dsec" aria-labelledby="dsSite"><h3 class="micro" id="dsSite">On your site</h3>' +
      '<div class="ab2-f" data-serrow><label for="f-series">Series</label>' + seriesSelect(series, x.series) + '</div>' +
      fld('About this work <span class="ab2-opt">optional</span>', '<textarea class="ab-field" id="f-desc" data-f="desc" rows="2" placeholder="A line or two about this work">' + esc(x.desc) + '</textarea>', 'f-desc') +
      '</section>' +
      '<div class="danger-zone"><div class="acts">' +
      '<button type="button" class="btn" id="dHide">' + (x.hidden ? I.eye + 'Show on site' : I.eyeOff + 'Hide from site') + '</button>' +
      '<button type="button" class="textbtn danger" id="dDelete">Delete work</button></div>' +
      '<span class="n">' + (x.hidden ? 'Hidden works stay here in your studio. Show it to put it back on your site.' : 'Hidden works stay here in your studio but come off your site.') + '</span>' +
      '<div id="confirmSlot"></div></div>' +
      '<div class="dfoot mob-only"><span>Changes are kept as you go.</span><button type="button" class="btn ink" id="dDone">Done</button></div>';

    d.hidden = false;
    if (!isDesktop()) { v.hidden = false; document.body.style.overflow = 'hidden'; }
    document.body.classList.add('drawer-open');
    $$('.card, .row', $('#main')).forEach(function (c) { c.classList.toggle('current', c.dataset.id === x.id); });

    var patch = function (p) {
      var before = {}; Object.keys(p).forEach(function (k) { before[k] = x[k]; x[k] = p[k]; });
      renderPubbar(); refreshCard(x);
      store.updateWork(x.id, p).catch(function () { Object.assign(x, before); saveFailed(); openDrawer(x.id); renderWorksIfShown(); });
    };
    $$('[data-f]', d).forEach(function (inp) {
      inp.addEventListener('input', function () {
        var k = inp.dataset.f, val = inp.value;
        if (k === 'price') { val = num(val); $('#f-was').innerHTML = wasLine(Object.assign({}, x, { price: val })); $('#moneyWrap').classList.toggle('changed', !!(live && live.price !== val)); }
        if (k === 'year') val = String(val).replace(/[^\d]/g, '').slice(0, 4);
        patch(o(k, val));
      });
    });
    wireSeries(d, x, patch);
    var ta = $('#f-desc', d), grow = function () { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    ta.addEventListener('input', grow); grow();
    // One status: for sale, sold (red dot) or not for sale (no price).
    $$('[data-st]', d).forEach(function (b) {
      b.addEventListener('click', function () {
        var st = b.dataset.st; if (st === saleOf(x)) return;
        patch({ sold: st === 'sold', nfs: st === 'nfs' });
        $$('[data-st]', d).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        $('#stNote').textContent = saleNote(x); $('#priceF').hidden = !!x.nfs;
      });
    });
    var step = function (w) { if (!w) return; lastFocus = null; d.scrollTop = 0; go('#work/' + encodeURIComponent(w.id)); };
    $('#dPrev').addEventListener('click', function () { step(prev); var b = $('#dPrev'); if (b && !b.disabled) b.focus(); });
    $('#dNext').addEventListener('click', function () { step(next); var b = $('#dNext'); if (b && !b.disabled) b.focus(); });
    $('#dDone').addEventListener('click', closeToWorks);
    $('#dHide').addEventListener('click', function () {
      patch({ hidden: !x.hidden }); toast(x.hidden ? 'Hidden. It comes off your site when you publish.' : 'Back on show when you publish.'); openDrawer(x.id);
    });
    $('#dDelete').addEventListener('click', function () {
      $('#confirmSlot').innerHTML = '<div class="confirm" role="alertdialog" aria-labelledby="cfH" aria-describedby="cfN">' +
        '<div><div class="h" id="cfH">Delete ' + esc(x.title) + '?</div><div class="n" id="cfN">It leaves your studio for good, and comes off your site when you next publish.</div></div>' +
        '<div class="acts"><button type="button" class="btn" id="cfKeep">Keep it</button><button type="button" class="btn danger" id="cfDel">Delete</button></div></div>';
      $('#cfKeep').focus();
      $('#cfKeep').addEventListener('click', function () { $('#confirmSlot').innerHTML = ''; $('#dDelete').focus(); });
      $('#cfDel').addEventListener('click', function () {
        var i = S.works.indexOf(x); S.works.splice(i, 1);
        closeToWorks(); toast('Deleted ' + x.title);
        store.deleteWork(x.id).catch(function () { S.works.splice(i, 0, x); saveFailed(); renderWorks(); renderPubbar(); });
      });
    });
    var photoSaved = function (msg) { return function (r) { patch({ img: r.img, orig: r.orig, thumb: r.thumb, crop: r.crop }); openDrawer(x.id); toast(msg); }; };
    $('#dCrop').addEventListener('click', function () {
      // Works from before cropping existed have no original: their current photo is the whole photo.
      openCropModal({ title: 'Adjust crop', src: x.orig || x.img, crop: x.orig ? x.crop : { mode: 'whole' }, isNew: false, onSaved: photoSaved('Crop saved') });
    });
    $('#dReplace').addEventListener('click', function () {
      pickPhoto(false, function (dataUrl) {
        openCropModal({ title: 'New photo', src: dataUrl, crop: { mode: 'crop', pts: SaoraCrop.DEFAULT }, isNew: true, onSaved: photoSaved('Photo replaced') });
      });
    });
    wireViews(x, patch);
    $('#dClose').addEventListener('click', closeToWorks);
    v.onclick = closeToWorks;
    setTimeout(function () { var c = $('#dClose'); if (c && !d.contains(document.activeElement)) c.focus(); }, 30);
  }
  /* Other views of the same work: a detail, the side, the back, the work on a wall. Up to four. */
  var VIEW_LABELS = [['', 'No label', 'Sin etiqueta'], ['detail', 'Detail', 'Detalle'], ['side', 'Side', 'Lateral'], ['back', 'Back', 'Reverso'], ['installed', 'Installed', 'Instalada']];
  function viewsHtml(x) {
    var vs = x.views || [];
    var es = window.SaoraI18n && SaoraI18n.lang === 'es';
    return '<section class="dsec dviews" aria-labelledby="dsViews"><h3 class="micro" id="dsViews">Other views</h3>' +
      '<p class="ab-hint">A detail, the side, the back or the work on a wall. Up to four.</p><ul class="vlist">' +
      vs.map(function (v, i) {
        return '<li class="vitem"><img src="' + esc(v.img) + '" alt="">' +
          '<label class="sr-only" for="vl' + i + '">Label for view ' + (i + 1) + '</label>' +
          '<select id="vl' + i + '" data-vlabel="' + i + '">' + VIEW_LABELS.map(function (l) { return '<option value="' + l[0] + '"' + (v.label === l[0] ? ' selected' : '') + '>' + (es ? l[2] : l[1]) + '</option>'; }).join('') + '</select>' +
          '<span class="vacts">' + (i > 0 ? '<button type="button" class="textbtn" data-vup="' + i + '" aria-label="Move view ' + (i + 1) + ' earlier">Earlier</button>' : '') +
          '<button type="button" class="textbtn danger" data-vdel="' + i + '" aria-label="Remove view ' + (i + 1) + '">Remove</button></span></li>';
      }).join('') + '</ul>' +
      (vs.length < 4 ? '<button type="button" class="btn outline" id="dAddView"><span class="plus" aria-hidden="true">' + I.plus + '</span>Add a view</button>' : '') +
      '</section>';
  }
  function wireViews(x, patch) {
    var set = function (vs, msg) { patch({ views: vs }); openDrawer(x.id); if (msg) toast(msg); };
    var add = $('#dAddView');
    if (add) add.addEventListener('click', function () {
      pickPhoto(false, function (dataUrl) {
        toast('Uploading the view…');
        store.uploadPhoto(dataUrl).then(function (r) {
          set((x.views || []).concat([{ img: r.url, label: '' }]), 'View added. It goes on your site when you publish.');
          var b = $('#dAddView') || $('#dsViews'); if (b) b.focus && b.focus();
        }, function () { toast('The upload didn’t go through. Check your connection and try again.'); });
      });
    });
    $$('[data-vlabel]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var vs = (x.views || []).map(function (v) { return { img: v.img, label: v.label }; });
        vs[+sel.dataset.vlabel].label = sel.value; patch({ views: vs });
      });
    });
    $$('[data-vup]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.dataset.vup, vs = (x.views || []).slice(); var t = vs[i - 1]; vs[i - 1] = vs[i]; vs[i] = t; set(vs);
      });
    });
    $$('[data-vdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var vs = (x.views || []).slice(); vs.splice(+b.dataset.vdel, 1); set(vs, 'View removed. It comes off your site when you publish.');
      });
    });
  }
  function saleOf(x) { return x.nfs ? 'nfs' : x.sold ? 'sold' : 'sale'; }
  function saleNote(x) { return x.nfs ? 'Shown on your site as not for sale, with no price' : x.sold ? 'A red dot now sits beside it on your site' : 'Shown on your site with its price'; }
  function o(k, v) { var r = {}; r[k] = v; return r; }
  function row(label, control, forId) { return '<div class="frow"><label class="micro" for="' + forId + '">' + label + '</label>' + control + '</div>'; }
  function wasLine(x) { var l = S.live.works[x.id]; return l && l.price !== x.price ? 'Was ' + eur(l.price) + ' on your site' : (x.draft ? 'Shows when you publish' : 'As on your site'); }
  function seriesSelect(list, cur, pre) {
    return '<div class="selwrap"><select id="' + (pre || 'f') + '-series"><option value=""' + (cur ? '' : ' selected') + '>No series</option>' +
      list.map(function (s) { return '<option translate="no"' + (s === cur ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') +
      '<option value="__new">+ New series</option></select>' + I.chev + '</div>';
  }
  function wireSeries(d, x, patch, pre) {
    pre = pre || 'f';
    var sel = $('#' + pre + '-series', d);
    sel.addEventListener('change', function () {
      if (sel.value !== '__new') { patch({ series: sel.value }); return; }
      var rowEl = sel.closest('.frow, [data-serrow]'), lc = rowEl.hasAttribute('data-serrow') ? '' : ' class="micro"';
      rowEl.innerHTML = '<label' + lc + ' for="' + pre + '-newseries">Series</label><div class="newseries"><input id="' + pre + '-newseries" placeholder="Name the series" autocomplete="off"><div class="ns-acts"><button type="button" class="btn" data-ns="ok">Add series</button><button type="button" class="textbtn" data-ns="cancel">Cancel</button></div></div>';
      var inp = $('#' + pre + '-newseries', d); inp.focus();
      var finish = function (save) {
        var name = inp.value.trim();
        if (save && name) patch({ series: name });
        rowEl.innerHTML = '<label' + lc + ' for="' + pre + '-series">Series</label>' + seriesSelect(store.series().concat(save && name && store.series().indexOf(name) < 0 ? [name] : []), x.series, pre);
        wireSeries(d, x, patch, pre);
      };
      $('[data-ns="ok"]', rowEl).addEventListener('click', function () { finish(true); });
      $('[data-ns="cancel"]', rowEl).addEventListener('click', function () { finish(false); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); finish(true); } if (e.key === 'Escape') { e.stopPropagation(); finish(false); } });
    });
  }
  function refreshCard(x) {
    var el = $('#main [data-id="' + CSS.escape(x.id) + '"]');
    if (!el || !$('.works-page')) return;
    var fresh = document.createElement('div');
    fresh.innerHTML = ui.view === 'list' ? listHtml(false, S.works) : gridHtml(S.works);
    var n = $('[data-id="' + CSS.escape(x.id) + '"]', fresh);
    if (!n) return;
    el.className = n.className + ' current';
    var a = $('.cap, .rmain', el), b = $('.cap, .rmain', n); if (a && b) a.innerHTML = b.innerHTML;
    var ra = $('.rend', el), rb = $('.rend', n); if (ra && rb) ra.innerHTML = rb.innerHTML;
    var ia = $('img', el), ib = $('img', n); if (ia && ib && ia.getAttribute('src') !== ib.getAttribute('src')) ia.src = ib.getAttribute('src');
  }
  function renderWorksIfShown() { if ($('.works-page')) renderWorks(); }
  function closeDrawer() {
    var d = $('#drawer'); if (d.hidden) return;
    d.hidden = true; $('#veil').hidden = true; document.body.style.overflow = '';
    document.body.classList.remove('drawer-open');
    renderWorksIfShown();
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }

  /* ---------- Add a work ---------- */
  function steps(n) {
    return '<div class="steps"><span class="micro">Add a work · ' + n + ' of 3</span><div class="bars">' +
      [1, 2, 3].map(function (i) { return '<span' + (i <= n ? ' class="on"' : '') + '></span>'; }).join('') + '</div></div>';
  }
  function renderAdd() {
    add = add || { step: 1 };
    var main = $('#main');
    if (add.step === 1) {
      main.innerHTML =
        '<div class="cam" id="cam"><img class="bg" src="img/studio-valencia.jpg" alt="">' +
        '<div class="shade-t"></div><div class="shade-b"></div><div class="corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<div class="add-top"><a class="iconbtn" href="#works" aria-label="Close">' + I.x + '</a>' + steps(1) + '<span style="width:44px"></span></div>' +
        '<div class="found"><span>' + I.check + (isDesktop() ? 'Drop a photo of the painting here' : 'Fill the frame, square-on') + '</span></div>' +
        '<div class="shutter-row">' +
        '<button type="button" class="side" id="pickLib">' + I.photos + 'Photos</button>' +
        '<button type="button" class="shutter" id="shutter" aria-label="Take the photo"><span></span></button>' +
        '<span class="side muted">Square-on, in soft daylight</span></div></div>';
      $('#shutter').addEventListener('click', function () { pickPhoto(true, gotPhoto); });
      $('#pickLib').addEventListener('click', function () { pickPhoto(false, gotPhoto); });
      var cam = $('#cam');
      cam.addEventListener('dragover', function (e) { e.preventDefault(); cam.classList.add('drop-over'); });
      cam.addEventListener('dragleave', function () { cam.classList.remove('drop-over'); });
      cam.addEventListener('drop', function (e) { e.preventDefault(); cam.classList.remove('drop-over'); var f = e.dataTransfer.files[0]; if (f) readFile(f, gotPhoto); });
      $('#shutter').focus();
      return;
    }
    if (add.step === 2) {
      var failed = add.failed;
      main.innerHTML =
        '<div class="add"><div class="add-top"><button type="button" class="iconbtn" id="aBack" aria-label="Back">' + I.back + '</button>' + steps(2) + '<span style="width:44px"></span></div>' +
        '<div class="add-body crop-body" id="aCrop">' + SaoraCrop.html({ mode: add.crop.mode }) +
        (failed ? '<div class="alert" role="alert">' + I.alert + '<p>Couldn’t save that photo. Check your connection and try again.</p></div>' : '') +
        '</div><div class="add-foot"><button type="button" class="btn big" id="aRetake">Retake</button>' +
        '<button type="button" class="btn fill big" id="aUse">' + (failed ? 'Retry' : 'Use this photo') + '</button></div></div>';
      var ctl = SaoraCrop.mount($('#aCrop'), { src: add.photo, crop: add.crop, onChange: function (c) { add.crop = c; } });
      var restart = function () { ctl.destroy(); add = { step: 1 }; renderAdd(); };
      $('#aBack').addEventListener('click', restart);
      $('#aRetake').addEventListener('click', restart);
      $('#aUse').addEventListener('click', function () {
        var b = this; b.disabled = true; b.textContent = add.crop.mode === 'crop' ? 'Straightening…' : 'Saving…';
        add.crop = ctl.get();
        setTimeout(function () { // let the button repaint before the straightening work
          finishPhoto(add.photo, add.crop, true).then(function (r) {
            ctl.destroy(); add.url = r.img; add.orig = r.orig; add.thumb = r.thumb; add.failed = false; add.step = 3; renderAdd();
          }).catch(function () { ctl.destroy(); add.failed = true; renderAdd(); $('#aUse').focus(); });
        }, 30);
      });
      return;
    }
    if (add.year === undefined) add.year = String(new Date().getFullYear());
    var chipRow = function (k) {
      var list = suggestions(k).filter(function (v) { return v !== (add[k] || ''); });
      return list.length ? '<div class="chips" data-chips="' + k + '">' + list.map(function (v) {
        return '<button type="button" class="chip" data-chip="' + k + '" data-v="' + esc(v) + '">' + esc(v) + '</button>';
      }).join('') + '</div>' : '';
    };
    main.innerHTML =
      '<div class="add"><div class="add-top"><button type="button" class="iconbtn" id="aBack" aria-label="Back">' + I.back + '</button>' + steps(3) + '<span style="width:44px"></span></div>' +
      '<form class="add-body" id="aForm" novalidate>' +
      '<div class="draftcard"><span class="mini"><img src="' + esc(add.url) + '" alt=""></span><div><span class="micro tag-draft">Draft</span><div class="n">Not on your site until<br>you publish.</div></div></div>' +
      '<h1 style="margin-top:34px">Name it and price it</h1>' + langNudge() +
      '<div class="bigfields"><div class="bigfield"><label class="micro" for="aTitle">Title</label><input class="t" id="aTitle" placeholder="Untitled" autocomplete="off" value="' + esc(add.title || '') + '"></div>' +
      '<div class="bigfield"><label class="micro" for="aPrice">Price</label><div class="pricebox"><span aria-hidden="true">' + cur() + '</span><input id="aPrice" inputmode="decimal" placeholder="0" value="' + esc(add.price || '') + '"></div></div></div>' +
      '<section class="add-more" aria-labelledby="aMoreH"><div class="more-head"><h2 class="micro" id="aMoreH">More details</h2><p>Optional. Add them now or any time later.</p></div>' +
      '<div class="fields">' +
      row('Year', '<input id="a-year" data-a="year" inputmode="numeric" autocomplete="off" value="' + esc(add.year || '') + '">', 'a-year') +
      '<div class="frow has-chips"><label class="micro" for="a-medium">Medium</label><input id="a-medium" data-a="medium" autocomplete="off"' + (suggestions('medium').length ? '' : ' placeholder="Oil on canvas"') + ' value="' + esc(add.medium || '') + '">' + chipRow('medium') + '</div>' +
      '<div class="frow has-chips"><label class="micro" for="a-size">Size</label><input id="a-size" data-a="size" autocomplete="off"' + (suggestions('size').length ? '' : ' placeholder="80 × 100 cm"') + ' value="' + esc(add.size || '') + '">' + chipRow('size') + '</div>' +
      '<div class="frow"><label class="micro" for="a-series">Series</label>' + seriesSelect(store.series(), add.series || '', 'a') + '</div>' +
      '<div class="frow tall"><label class="micro" for="a-desc" data-es="Descripción">About</label><textarea id="a-desc" data-a="desc" rows="2" placeholder="A line or two about this work">' + esc(add.desc || '') + '</textarea></div>' +
      '</div></section>' +
      '<div class="add-foot add-save"><button type="submit" class="btn fill big" id="aSave">Save as draft</button></div></form></div>';
    $('#aBack').addEventListener('click', function () { add.step = 2; renderAdd(); });
    $('#aTitle').addEventListener('input', function (e) { add.title = e.target.value; });
    $('#aPrice').addEventListener('input', function (e) { add.price = e.target.value; });
    $$('[data-a]', main).forEach(function (inp) {
      inp.addEventListener('input', function () {
        var k = inp.dataset.a;
        if (k === 'year') { inp.value = inp.value.replace(/[^\d]/g, '').slice(0, 4); }
        add[k] = inp.value;
        var chips = $('[data-chips="' + k + '"]', main);
        if (chips) $$('.chip', chips).forEach(function (c) { c.hidden = c.dataset.v === inp.value; });
      });
    });
    $$('.chip', main).forEach(function (c) {
      c.addEventListener('click', function () {
        var k = c.dataset.chip, inp = $('#a-' + k, main);
        inp.value = c.dataset.v; add[k] = c.dataset.v;
        $$('.chip', c.parentNode).forEach(function (o) { o.hidden = o.dataset.v === c.dataset.v; });
      });
    });
    wireSeries($('#aForm'), add, function (p) { Object.assign(add, p); }, 'a');
    var aTa = $('#a-desc', main), aGrow = function () { aTa.style.height = 'auto'; aTa.style.height = aTa.scrollHeight + 'px'; };
    aTa.addEventListener('input', aGrow); aGrow();
    $('#aForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('#aSave'); btn.disabled = true; btn.textContent = 'Saving…';
      var yr = parseInt(add.year, 10);
      store.addWork({
        title: (add.title || '').trim() || 'Untitled', price: num(add.price), img: add.url, orig: add.orig || add.url, thumb: add.thumb || '', crop: add.crop,
        year: Number.isFinite(yr) ? yr : null, medium: (add.medium || '').trim(), size: (add.size || '').trim(),
        series: add.series || '', desc: (add.desc || '').trim()
      })
        .then(function (x) { S.works.unshift(x); add = null; go('#works'); toast('Saved as a draft'); })
        .catch(function () { btn.disabled = false; btn.textContent = 'Save as draft'; saveFailed(); });
    });
    setTimeout(function () { $('#aTitle').focus(); }, 30);
  }
  function suggestions(k) {
    var count = {};
    S.works.forEach(function (w) { var v = String(w[k] || '').trim(); if (v) count[v] = (count[v] || 0) + 1; });
    return Object.keys(count).sort(function (p, q) { return count[q] - count[p]; }).slice(0, 3);
  }
  function gotPhoto(dataUrl) { add = { step: 2, photo: dataUrl, crop: { mode: 'crop', pts: SaoraCrop.DEFAULT } }; renderAdd(); scrollTo(0, 0); }

  /* Turn a photo + crop choice into the site image. The original is always kept, so the crop can be
     changed later. isNew = the original still needs uploading (a fresh photo, not one already stored). */
  function finishPhoto(src, crop, isNew) {
    var keep = isNew ? store.uploadPhoto(src) : Promise.resolve({ url: src });
    var whole = !crop || crop.mode !== 'crop';
    // The site image: the original as it is, or the straightened crop.
    var final = whole ? Promise.resolve(src) : SaoraCrop.render(src, crop, store.live ? 2000 : 1600);
    var cut = whole ? keep : final.then(function (d) { return store.uploadPhoto(d); });
    // A small copy for the Studio's grid and lists, so they load fast on phone data.
    var thumb = final.then(function (d) { return SaoraCrop.render(d, { mode: 'whole' }, 640); }).then(function (d) { return store.uploadPhoto(d); });
    return Promise.all([keep, cut, thumb]).then(function (r) {
      // "Whole photo" keeps the last corners, so switching back to cropping picks up where they left off.
      return { img: r[1].url, orig: r[0].url, thumb: r[2].url, crop: whole ? { mode: 'whole', pts: crop && crop.pts } : crop };
    });
  }

  /* The same crop editor as the add flow, over everything: for "Adjust crop" and "Replace photo". */
  function openCropModal(o) {
    var m = $('#modal');
    modalReturn = document.activeElement;
    m.setAttribute('aria-label', o.title);
    m.style.background = 'var(--bg)';
    m.innerHTML = '<div class="crop-modal"><div class="wall-bar"><span class="micro" style="color:var(--muted)">' + esc(o.title) + '</span>' +
      '<button type="button" class="iconbtn" id="cmClose" aria-label="Close without saving">' + I.x + '</button></div>' +
      '<div class="crop-modal-body" id="cmBody">' + SaoraCrop.html({ mode: o.crop && o.crop.mode }) + '</div>' +
      '<div class="add-foot crop-modal-foot"><button type="button" class="btn big" id="cmCancel">Cancel</button><button type="button" class="btn fill big" id="cmSave">Save</button></div></div>';
    m.hidden = false; document.body.style.overflow = 'hidden';
    var ctl = SaoraCrop.mount($('#cmBody'), { src: o.src, crop: o.crop });
    modalCleanup = ctl.destroy;
    $('#cmClose').addEventListener('click', closeModal);
    $('#cmCancel').addEventListener('click', closeModal);
    $('#cmSave').addEventListener('click', function () {
      var b = this, crop = ctl.get(); b.disabled = true; b.textContent = crop.mode === 'crop' ? 'Straightening…' : 'Saving…';
      setTimeout(function () {
        finishPhoto(o.src, crop, o.isNew).then(function (r) { closeModal(); o.onSaved(r); })
          .catch(function () { b.disabled = false; b.textContent = 'Save'; toast('Couldn’t save that photo. Check your connection and try again.'); });
      }, 30);
    });
    $('#cmSave').focus();
  }

  var photoCb = null;
  function pickPhoto(camera, cb) {
    var inp = $('#photoInput'); photoCb = cb;
    if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture');
    inp.value = ''; inp.click();
  }
  $('#photoInput').addEventListener('change', function (e) { var f = e.target.files[0]; if (f && photoCb) readFile(f, photoCb); });
  function readFile(file, cb) {
    if (!/^image\//.test(file.type)) { toast('That isn’t a photo. Try a JPEG or PNG.'); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      // "We'll handle sizing": 1600px on the long edge keeps drafts light on a phone.
      var max = store.live ? 2400 : 1600, s = Math.min(1, max / Math.max(img.width, img.height));
      var c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      cb(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = function () { toast('Couldn’t read that photo. Try another.'); };
    img.src = url;
  }

  /* ---------- Sign in (emailed link) ---------- */
  function renderSignin() {
    $('#pubbar').hidden = true;
    if (store.live) {
      $('#main').innerHTML = '<div class="head signin"><span class="micro">Saora Studio</span><h1>You’re signed in</h1>' +
        '<p>This device stays signed in. <a href="#works">Go to your works</a>.</p></div>';
      return;
    }
    $('#main').innerHTML = '<div class="head signin"><span class="micro">Saora Studio</span><h1>Sign in to your studio</h1>' +
      '<p>Enter the email address Saora has for you. We’ll send a link that opens your studio. No password needed.</p>' +
      '<form id="siForm" class="si-form" novalidate><label class="micro" for="siEmail">Email</label>' +
      '<input id="siEmail" class="ab-field" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" required>' +
      '<button type="submit" class="btn fill big" id="siGo">Email me a link</button>' +
      '<p class="ab-hint" id="siMsg" role="status" aria-live="polite"></p></form>' +
      '<p class="ab-hint">Just looking? <a href="#works">See the demo studio</a>.</p></div>';
    var f = $('#siForm'), msg = $('#siMsg'), go = $('#siGo'), em = $('#siEmail');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = em.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'That email address doesn’t look complete.'; msg.classList.add('warn'); em.focus(); return; }
      go.disabled = true; go.textContent = 'Sending…'; msg.classList.remove('warn'); msg.textContent = '';
      store.requestSignin(v).then(function () {
        f.innerHTML = '<p class="si-sent">Check your email. If <strong>' + esc(v) + '</strong> belongs to a Saora artist, a link is on its way. It works once, for the next 20 minutes.</p>';
      }, function (e) {
        go.disabled = false; go.textContent = 'Email me a link'; msg.classList.add('warn');
        msg.textContent = e && e.status === 503 ? 'Email sign-in isn’t switched on yet. Ask James for your private link.' : 'That didn’t go through. Check your connection and try again.';
      });
    });
    setTimeout(function () { em.focus(); }, 30);
  }

  /* ---------- About (the artist's words on their site) ---------- */
  var openEx = -1;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function exList() { return S.exhibitions || (S.exhibitions = []); }
  function saveAbout(patch) {
    Object.keys(patch).forEach(function (k) { S[k] = JSON.parse(JSON.stringify(patch[k])); });
    renderPubbar();
    store.updateAbout(patch).catch(function () { saveFailed(); reload(); });
  }
  /* A field with its label above it (the About tab's editors). */
  function fld(label, control, id, cls) { return '<div class="ab2-f' + (cls ? ' ' + cls : '') + '"><label for="' + id + '">' + label + '</label>' + control + '</div>'; }
  var TYPE_LABEL = { solo: 'Solo', group: 'Group', fair: 'Art fair' };
  function exLine(e) {
    var where = [e.venue, e.city].filter(Boolean).join(', ');
    return '<span class="y">' + esc(e.year || '') + '</span><span class="tx"><span class="t"' + (e.title ? ' translate="no">' + esc(e.title) : '><span class="ph">Untitled show</span>') + '</span>' +
      '<span class="m">' + (where ? '<span translate="no">' + esc(where) + '</span>' : '') + (e.selected ? (where ? ' · ' : '') + 'Selected' : '') + '</span></span>' +
      '<span class="badge">' + (TYPE_LABEL[e.type] || 'Group') + '</span>';
  }
  function exHtml() {
    var list = exList();
    if (!list.length) return '<p class="ab-empty">No exhibitions yet. Add your first show and it appears on your site when you publish.</p>';
    return list.map(function (e, n) {
      var open = n === openEx;
      return '<div class="ex' + (open ? ' open' : '') + '" data-ex="' + n + '">' +
        '<button type="button" class="ex-sum" aria-expanded="' + open + '" aria-controls="exEd' + n + '">' + exLine(e) + I.chev + '</button>' +
        (open ? '<div class="ex-ed" id="exEd' + n + '"><div class="ab2-grid">' +
          fld('Title', '<input class="ab-field" id="ex-title" data-exf="title" autocomplete="off" value="' + esc(e.title) + '" placeholder="Name of the show">', 'ex-title', 'wide') +
          fld('Gallery or venue', '<input class="ab-field" id="ex-venue" data-exf="venue" autocomplete="off" value="' + esc(e.venue) + '">', 'ex-venue') +
          fld('City', '<input class="ab-field" id="ex-city" data-exf="city" autocomplete="off" value="' + esc(e.city) + '">', 'ex-city') +
          fld('Year', '<input class="ab-field" id="ex-year" data-exf="year" inputmode="numeric" autocomplete="off" value="' + esc(e.year || '') + '">', 'ex-year') +
          fld('Link', '<input class="ab-field" id="ex-link" data-exf="link" type="url" inputmode="url" autocapitalize="none" spellcheck="false" autocomplete="off" value="' + esc(e.link || '') + '" placeholder="The gallery’s page for the show">', 'ex-link') +
          fld('Opens', '<input class="ab-field" id="ex-start" data-exf="start" type="date" value="' + esc(e.start || '') + '">', 'ex-start') +
          fld('Closes', '<input class="ab-field" id="ex-end" data-exf="end" type="date" value="' + esc(e.end || '') + '">', 'ex-end') +
          '</div>' +
          '<div class="ab2-f"><span class="flab" id="exTypeL">Kind of show</span><div class="crop-seg ex-type" role="group" aria-labelledby="exTypeL">' +
          '<button type="button" data-type="solo" aria-pressed="' + (e.type === 'solo') + '">Solo show</button><button type="button" data-type="group" aria-pressed="' + (e.type === 'group' || !e.type) + '">Group show</button><button type="button" data-type="fair" aria-pressed="' + (e.type === 'fair') + '">Art fair</button></div></div>' +
          '<div class="soldrow"><div><div class="h">Selected</div><div class="n">Selected shows lead your exhibition list.</div></div>' +
          '<button type="button" class="switch" role="switch" id="exSel" aria-checked="' + !!e.selected + '" aria-label="Selected"><span class="track"><span class="knob"></span></span></button></div>' +
          '<p class="ab-hint">With dates, your site shows the show as current while it’s on, by itself.</p><div class="ex-acts" id="exActs"><button type="button" class="textbtn danger" id="exRemove">Remove</button><button type="button" class="btn" id="exDone">Done</button></div></div>' : '') +
        '</div>';
    }).join('');
  }
  /* Short lists on the About tab (galleries, texts, installation views) share one editor: a summary
     line per item that opens into its fields, with Done and Remove, like exhibitions. */
  var openItem = {};
  var LISTCFG = {
    representation: {
      empty: 'No galleries yet.',
      what: 'this gallery',
      blank: function () { return { gallery: '', city: '', link: '' }; },
      line: function (r) { return '<span class="tx"><span class="t"' + (r.gallery ? ' translate="no">' + esc(r.gallery) : '><span class="ph">Gallery name</span>') + '</span><span class="m" translate="no">' + esc(r.city || '') + '</span></span>'; },
      fields: [['gallery', 'Gallery', 'Gallery name'], ['city', 'City', ''], ['link', 'Website', 'The gallery’s page about you']]
    },
    texts: {
      empty: 'No texts yet.',
      what: 'this text',
      blank: function () { return { title: '', author: '', publication: '', year: new Date().getFullYear(), link: '' }; },
      line: function (t) {
        var by = [t.author, t.publication].filter(Boolean).join(', ');
        return '<span class="y">' + esc(t.year || '') + '</span><span class="tx"><span class="t"' + (t.title ? ' translate="no">' + esc(t.title) : '><span class="ph">Untitled text</span>') + '</span><span class="m" translate="no">' + esc(by) + '</span></span>';
      },
      fields: [['title', 'Title', 'Title of the essay or article'], ['author', 'Author', ''], ['publication', 'Published in', 'Magazine, catalogue or website'], ['year', 'Year', ''], ['link', 'Link', 'Where to read it']]
    },
    installs: {
      empty: 'No installation views yet.',
      what: 'this photo',
      line: function (v) {
        return '<span class="thumb"><img src="' + esc(v.img) + '" alt=""></span><span class="tx"><span class="t" translate="no">' + (v.exhibition ? esc(v.exhibition) : '<span class="ph">Not linked to a show</span>') + '</span><span class="m" translate="no">' + esc(v.credit || '') + '</span></span>';
      },
      fields: [['exhibition', 'Show', 'select'], ['credit', 'Photo credit', 'Photo: name of the photographer']]
    }
  };
  function itemsOf(key) { return S[key] || (S[key] = []); }
  function itemsHtml(key) {
    var cfg = LISTCFG[key], list = itemsOf(key);
    if (!list.length) return '<p class="ab-empty">' + cfg.empty + '</p>';
    return list.map(function (it, n) {
      var open = openItem[key] === n, idp = key + n;
      return '<div class="ex' + (open ? ' open' : '') + '" data-item="' + n + '">' +
        '<button type="button" class="ex-sum" aria-expanded="' + open + '" aria-controls="' + idp + 'Ed">' + cfg.line(it) + I.chev + '</button>' +
        (open ? '<div class="ex-ed" id="' + idp + 'Ed"><div class="ab2-grid">' + cfg.fields.map(function (f) {
          var id = idp + '-' + f[0];
          if (f[2] === 'select') {
            var shows = exList().map(function (e) { return e.title; }).filter(Boolean);
            return fld(f[1], '<select class="ab-field" id="' + id + '" data-itf="' + f[0] + '"><option value="">Not linked to a show</option>' + shows.map(function (t) {
              return '<option translate="no"' + (t === it[f[0]] ? ' selected' : '') + '>' + esc(t) + '</option>';
            }).join('') + '</select>', id, 'wide');
          }
          var extra = f[0] === 'year' ? ' inputmode="numeric"' : f[0] === 'link' ? ' type="url" inputmode="url" autocapitalize="none" spellcheck="false"' : '';
          return fld(f[1], '<input class="ab-field" id="' + id + '" data-itf="' + f[0] + '" autocomplete="off"' + extra + ' value="' + esc(it[f[0]] == null ? '' : it[f[0]]) + '"' + (f[2] ? ' placeholder="' + esc(f[2]) + '"' : '') + '>', id, f[0] === 'title' || f[0] === 'gallery' ? 'wide' : '');
        }).join('') + '</div><div class="ex-acts" data-acts><button type="button" class="textbtn danger" data-remove>Remove</button><button type="button" class="btn" data-done>Done</button></div></div>' : '') +
        '</div>';
    }).join('');
  }
  function drawItems(key) {
    var box = $('#' + key + 'List'); if (!box) return;
    box.innerHTML = itemsHtml(key);
    if ($('.ab2-rail')) updateRail();
    if (key === 'representation') { var c = $('#abCourtesyRow'); if (c) c.hidden = !itemsOf(key).length; }
    $$('.ex-sum', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var n = +b.closest('[data-item]').dataset.item;
        openItem[key] = openItem[key] === n ? -1 : n;
        drawItems(key);
        var first = $('[data-item="' + n + '"] [data-itf]', box);
        if (openItem[key] === n && first) first.focus(); else { var s = $('[data-item="' + n + '"] .ex-sum', box); if (s) s.focus(); }
      });
    });
    var n = openItem[key]; if (n == null || n < 0 || !itemsOf(key)[n]) return;
    var ed = $('[data-item="' + n + '"]', box), cfg = LISTCFG[key];
    var put = function (k, v) {
      var list = itemsOf(key).slice(); list[n] = Object.assign({}, list[n]); list[n][k] = v;
      var p = {}; p[key] = list; saveAbout(p);
      $('.ex-sum', ed).innerHTML = cfg.line(list[n]) + I.chev;
    };
    $$('[data-itf]', ed).forEach(function (inp) {
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function () {
        var v = inp.value;
        if (inp.dataset.itf === 'year') { v = v.replace(/[^\d]/g, '').slice(0, 4); inp.value = v; v = v ? +v : null; }
        put(inp.dataset.itf, v);
      });
    });
    $('[data-done]', ed).addEventListener('click', function () { openItem[key] = -1; drawItems(key); var s = $('[data-item="' + n + '"] .ex-sum', box); if (s) s.focus(); });
    $('[data-remove]', ed).addEventListener('click', function () {
      var acts = $('[data-acts]', ed), it = itemsOf(key)[n];
      acts.innerHTML = '<span class="ex-q">Remove ' + esc(it.title || it.gallery || cfg.what) + '?</span><button type="button" class="btn" data-keep>Keep it</button><button type="button" class="btn danger" data-del>Remove</button>';
      $('[data-keep]', acts).focus();
      $('[data-keep]', acts).addEventListener('click', function () { drawItems(key); });
      $('[data-del]', acts).addEventListener('click', function () {
        var list = itemsOf(key).slice(); list.splice(n, 1); openItem[key] = -1;
        var p = {}; p[key] = list; saveAbout(p); drawItems(key);
        toast('Removed. It comes off your site when you publish.');
      });
    });
  }
  function addItem(key, item) {
    var list = itemsOf(key).slice(); list.unshift(item); openItem[key] = 0;
    var p = {}; p[key] = list; saveAbout(p); drawItems(key);
    var first = $('#' + key + 'List [data-item="0"] [data-itf]'); if (first) first.focus();
  }
  function cvHtml() {
    if (!S.cv) return '<div class="ab2-empty"><span>No CV uploaded.</span><button type="button" class="btn outline" id="abCvUp"><span class="plus" aria-hidden="true">' + I.plus + '</span>Upload PDF</button></div>';
    return '<p class="ab-cv">Your CV is uploaded. <a href="' + esc(S.cv) + '" target="_blank" rel="noopener">Open it</a></p>' +
      '<div class="ex-acts"><button type="button" class="textbtn" id="abCvUp">Replace</button><button type="button" class="textbtn danger" id="abCvDel">Remove</button></div>';
  }
  function drawCv() {
    var box = $('#abCv'); if (!box) return;
    box.innerHTML = cvHtml();
    if ($('.ab2-rail')) updateRail();
    $('#abCvUp').addEventListener('click', function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf';
      inp.addEventListener('change', function () {
        var f = inp.files[0]; if (!f) return;
        if (f.type !== 'application/pdf') { toast('That isn’t a PDF. Save your CV as a PDF and try again.'); return; }
        if (f.size > 10 * 1024 * 1024) { toast('That PDF is over 10 MB. Try a smaller version.'); return; }
        toast('Uploading your CV…');
        store.uploadFile(f).then(function (r) { saveAbout({ cv: r.url }); drawCv(); toast('CV uploaded. It goes on your site when you publish.'); }, function () { toast('The upload didn’t go through. Check your connection and try again.'); });
      });
      inp.click();
    });
    var del = $('#abCvDel'); if (del) del.addEventListener('click', function () { saveAbout({ cv: '' }); drawCv(); $('#abCvUp').focus(); toast('Removed. It comes off your site when you publish.'); });
  }

  /* The About tab: four groups of the artist's words, each field saying where it shows on the site.
     Desktop has a side menu; phones get section chips. Nothing here scores the artist: anything left
     empty simply doesn't appear on the site. */
  var AB_GROUPS = [
    { id: 'intro', title: 'Introduction', sub: 'The first words visitors read, in your own voice.', rows: ['statement', 'bio'] },
    { id: 'details', title: 'Details', sub: 'Short facts that sit around your name, and where enquiries go.', rows: ['born', 'availability', 'contact'] },
    { id: 'record', title: 'Record', sub: 'Where your work has been shown and who looks after it.', rows: ['exhibitions', 'representation', 'cv'] },
    { id: 'press', title: 'Press and photos', sub: 'What others have written, and your work seen on real walls.', rows: ['installs', 'texts'] },
    { id: 'audience', title: 'Mailing list', sub: 'People who want to hear about new work and shows. The list is yours.', rows: ['signup'] }
  ];
  var AB_ROWS = {
    statement: ['Statement', 'One sentence about what you make. It sits under your name.', 'Homepage'],
    bio: ['Bio', 'A few paragraphs in the third person. Leave an empty line between paragraphs.', 'About page'],
    born: ['Born and based', 'One line under your name. Leave both empty to hide it.', 'Under your name'],
    availability: ['Availability', 'A short status beside your location. Leave it empty to hide it.', 'Homepage'],
    contact: ['Contact', 'Enquiries about your works go to this email. It also shows on your site, so people can write to you.', 'Contact form'],
    exhibitions: ['Exhibitions', 'Listed newest first on your site.', 'About page'],
    representation: ['Representation', 'Galleries that represent you. Your site then says “Represented by”.', 'Footer'],
    cv: ['CV', 'Your full CV as a PDF, linked next to your exhibitions.', 'Next to exhibitions'],
    installs: ['Installation views', 'Photos of your work hanging in a show. Real shows only.', 'Classic homepage'],
    signup: ['Mailing list', 'A short sign-up on your site. Download the list any time and email it from Mailchimp, Substack, MailerLite or your own email.', 'Near your contact form'],
    texts: ['Texts', 'Essays, reviews and press about your work.', 'About page']
  };
  // Quick-add phrases, in the site's language (they end up on the site).
  function availChips() {
    return S.siteLang === 'es'
      ? ['Obra gráfica disponible', 'Encargos abiertos', 'Encargos cerrados', 'Disponible para residencias']
      : ['Prints available', 'Commissions open', 'Commissions closed', 'Available for residencies'];
  }
  function availParts(v) { return String(v || '').split(' · ').map(function (x) { return x.trim(); }).filter(Boolean); }
  function hasPart(parts, c) { c = c.toLowerCase(); return parts.some(function (x) { return x.toLowerCase() === c; }); }
  function bornLine() {
    var b = (S.born || '').trim(), w = (S.based || '').trim();
    if (S.siteLang === 'es') return [b && 'n. ' + b + '.', w && 'Vive y trabaja en ' + w + '.'].filter(Boolean).join(' ');
    return [b && 'Born ' + b + '.', w && 'Lives and works in ' + w + '.'].filter(Boolean).join(' ');
  }
  function paraCount(t) { var n = String(t || '').split(/\n\s*\n/).filter(function (x) { return x.trim(); }).length; return n === 1 ? '1 paragraph' : n + ' paragraphs'; }
  function rowStatus(k) {
    var n = function (c) { return c ? String(c) : ''; };
    switch (k) {
      case 'statement': return S.statement ? '' : 'Empty';
      case 'bio': return S.bio ? '' : 'Empty';
      case 'born': return S.born || S.based ? '' : 'Empty';
      case 'availability': return S.availability ? '' : 'Empty';
      case 'contact': return S.email ? '' : 'Empty';
      case 'exhibitions': return n(exList().length) || 'Empty';
      case 'representation': return n(itemsOf('representation').length) || 'Empty';
      case 'cv': return S.cv ? '' : 'Empty';
      case 'installs': return n(itemsOf('installs').length) || 'Empty';
      case 'texts': return n(itemsOf('texts').length) || 'Empty';
      case 'signup': return S.signup ? '' : 'Off';
    }
    return '';
  }
  function updateRail() {
    $$('[data-rail]').forEach(function (a) { var st = rowStatus(a.dataset.rail); $('.st', a).textContent = st; a.classList.toggle('is-empty', st === 'Empty'); });
  }
  function abRow(k, control) {
    var r = AB_ROWS[k];
    return '<div class="ab2-row" id="abr-' + k + '"><div class="ab2-lab"><h3>' + r[0] + '</h3><p>' + r[1] + '</p><span class="ab2-where">' + r[2] + '</span></div>' +
      '<div class="ab2-ctl">' + control + '</div></div>';
  }
  function addBtn(id, label) { return '<button type="button" class="btn outline ab2-add" id="' + id + '"><span class="plus" aria-hidden="true">' + I.plus + '</span>' + label + '</button>'; }

  function renderAbout() {
    var main = $('#main');
    var avail = availParts(S.availability);
    var C = {
      statement: '<textarea class="ab-field ab-lead" id="abStatement" data-ab="statement" rows="2" maxlength="400" aria-label="Statement">' + esc(S.statement || '') + '</textarea>',
      bio: '<textarea class="ab-field" id="abBio" data-ab="bio" rows="7" maxlength="6000" aria-label="Bio">' + esc(S.bio || '') + '</textarea><p class="ab2-count" id="abBioN">' + paraCount(S.bio) + '</p>',
      born: '<div class="ab2-two">' +
        fld('Born', '<input class="ab-field" id="abBorn" data-ab="born" maxlength="120" autocomplete="off" placeholder="1988, Kalmar" value="' + esc(S.born || '') + '">', 'abBorn') +
        fld('Lives and works in', '<input class="ab-field" id="abBased" data-ab="based" maxlength="120" autocomplete="off" placeholder="Stockholm" value="' + esc(S.based || '') + '">', 'abBased') +
        '</div><div class="ab2-reads" id="abBornR"' + (bornLine() ? '' : ' hidden') + '><span class="micro">Reads as</span><span class="v" translate="no">' + esc(bornLine()) + '</span></div>',
      availability: '<input class="ab-field" id="abAvail" data-ab="availability" maxlength="120" autocomplete="off" aria-label="Availability" value="' + esc(S.availability || '') + '">' +
        '<div class="ab2-quick"><span class="micro">Quick add</span>' + availChips().map(function (c) {
          return '<button type="button" class="ab2-chip" data-avail="' + esc(c) + '" aria-pressed="' + hasPart(avail, c) + '" translate="no">' + esc(c) + '</button>';
        }).join('') + '</div>' +
        '<div class="ab2-reads" id="abAvailR"' + (S.availability ? '' : ' hidden') + '><span class="micro">Reads as</span><span class="v caps" translate="no"><span class="dot" aria-hidden="true"></span>' + esc(S.availability || '') + '</span></div>',
      contact: '<div class="ab2-two">' +
        fld('Email', '<input class="ab-field" id="abEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" aria-describedby="abEmailH" value="' + esc(S.email || '') + '">', 'abEmail') +
        fld('Instagram <span class="ab2-opt">optional</span>', '<span class="ab2-ig"><span aria-hidden="true">@</span><input class="ab-field" id="abIg" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="yourhandle" value="' + esc(S.instagram || '') + '"></span>', 'abIg') +
        '</div><p class="ab-hint" id="abEmailH" hidden></p>',
      exhibitions: '<div class="ex-list" id="exList">' + exHtml() + '</div>' + addBtn('abAddEx', 'Add an exhibition'),
      representation: '<div class="ex-list" id="representationList"></div>' + addBtn('abAddRep', 'Add a gallery') +
        '<div class="soldrow" id="abCourtesyRow"><div><div class="h">Courtesy line</div><div class="n">Adds “All works courtesy the artist and your gallery” under your works.</div></div>' +
        '<button type="button" class="switch" role="switch" id="abCourtesy" aria-checked="' + !!S.courtesy + '" aria-label="Courtesy line"><span class="track"><span class="knob"></span></span></button></div>',
      cv: '<div id="abCv"></div>',
      installs: '<div class="ex-list" id="installsList"></div>' + addBtn('abAddInst', 'Add a photo'),
      texts: '<div class="ex-list" id="textsList"></div>' + addBtn('abAddText', 'Add a text'),
      signup: '<div class="soldrow"><div><div class="h">Sign-up on your site</div><div class="n">An email box and a consent tick box, near your contact form.</div></div>' +
        '<button type="button" class="switch" role="switch" id="abSignup" aria-checked="' + !!S.signup + '" aria-label="Sign-up on your site"><span class="track"><span class="knob"></span></span></button></div>' +
        fld('Already use a mailing list tool? <span class="ab2-opt">optional</span>', '<input class="ab-field" id="abSignupLink" type="url" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="https://yourname.substack.com" aria-describedby="abSignupLinkH" value="' + esc(S.signupLink || '') + '">', 'abSignupLink') +
        '<p class="ab-hint" id="abSignupLinkH">Paste its sign-up page and visitors go there instead. Leave it empty and we keep the list for you.</p>' +
        '<div id="abSignups"></div>'
    };
    main.innerHTML =
      '<div class="ab2"><div class="head ab2-head"><span class="micro">Your words on your site</span><h1>About</h1>' +
      '<p>Everything visitors learn about you, outside the work itself. Changes are kept as you go. Nothing goes live until you publish.</p>' + langNudge() + '</div>' +
      '<nav class="ab2-chips" aria-label="About sections">' + AB_GROUPS.map(function (g, i) {
        return '<a href="#abg-' + g.id + '" class="ab2-chipnav" data-jump="abg-' + g.id + '"' + (i === 0 ? ' aria-current="true"' : '') + '>' + g.title + '</a>';
      }).join('') + '</nav>' +
      '<div class="ab2-layout"><nav class="ab2-rail" aria-label="About sections">' + AB_GROUPS.map(function (g, i) {
        return '<p class="micro grp"><span>' + String(i + 1).padStart(2, '0') + '</span><span>' + g.title + '</span></p><ul>' + g.rows.map(function (k) {
          return '<li><a href="#abr-' + k + '" data-jump="abr-' + k + '" data-rail="' + k + '"><span>' + AB_ROWS[k][0] + '</span><span class="st"></span></a></li>';
        }).join('') + '</ul>';
      }).join('') + '</nav>' +
      '<div class="ab2-body">' + AB_GROUPS.map(function (g, i) {
        return '<section class="ab2-group" id="abg-' + g.id + '" aria-labelledby="abg-' + g.id + 'H"><span class="ab2-num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<h2 id="abg-' + g.id + 'H">' + g.title + '</h2><p class="ab2-sub">' + g.sub + '</p>' +
          '<div class="ab2-card">' + g.rows.map(function (k) { return abRow(k, C[k]); }).join('') + '</div></section>';
      }).join('') +
      (store.live ? '<p class="ab-signout">Signed in on this device. <button type="button" class="textbtn" id="abSignOut">Sign out</button></p>' : '') +
      '</div></div></div>';

    var top = $('.top'); if (top) document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
    var grow = function (ta) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    $$('textarea', main).forEach(function (ta) { grow(ta); ta.addEventListener('input', function () { grow(ta); }); });
    $$('[data-ab]', main).forEach(function (inp) {
      inp.addEventListener('input', function () { var p = {}; p[inp.dataset.ab] = inp.value; saveAbout(p); abLive(inp.dataset.ab); });
    });
    var em = $('#abEmail'), emH = $('#abEmailH');
    em.addEventListener('input', function () {
      var v = em.value.trim(), okv = !v || EMAIL.test(v);
      em.setAttribute('aria-invalid', String(!okv));
      emH.hidden = okv;
      emH.textContent = okv ? '' : 'Finish the address and it saves. Enquiries keep going to your current email until then.';
      emH.classList.toggle('warn', !okv);
      if (okv) { saveAbout({ email: v }); updateRail(); }
    });
    var ig = $('#abIg');
    ig.addEventListener('input', function () {
      var v = ig.value.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[\/?].*$/, '').replace(/[^A-Za-z0-9._]/g, '');
      if (v !== ig.value) ig.value = v;
      saveAbout({ instagram: v });
    });
    // Quick add: tap a phrase to add it to the availability line, tap again to take it out.
    // "Commissions open" and "Commissions closed" can't both be on.
    $$('[data-avail]', main).forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = availParts(S.availability), c = b.dataset.avail, same = function (x, y) { return x.toLowerCase() === y.toLowerCase(); };
        if (hasPart(parts, c)) parts = parts.filter(function (x) { return !same(x, c); });
        else {
          var chips = availChips(), clash = { 1: 2, 2: 1 }[chips.indexOf(c)];
          if (clash != null) parts = parts.filter(function (x) { return !same(x, chips[clash]); });
          parts.push(c);
        }
        var v = parts.join(' · ').slice(0, 120);
        $('#abAvail').value = v; saveAbout({ availability: v }); abLive('availability');
      });
    });
    // Jump links: the side menu and the phone chips scroll to their section.
    var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('[data-jump]', main).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = document.getElementById(a.dataset.jump); if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        var f = t.querySelector('textarea, input, select, button'); if (f && a.dataset.rail) setTimeout(function () { f.focus({ preventScroll: true }); }, reduceMotion ? 0 : 400);
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          $$('.ab2-chipnav', main).forEach(function (c) {
            if (c.dataset.jump !== en.target.id) { c.removeAttribute('aria-current'); return; }
            c.setAttribute('aria-current', 'true');
            c.parentNode.scrollLeft = c.offsetLeft - 20; // instant: a smooth scroll here would cancel the page's own
          });
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      $$('.ab2-group', main).forEach(function (g) { io.observe(g); });
    }
    $('#abAddEx').addEventListener('click', function () {
      var list = exList().slice();
      list.unshift({ year: new Date().getFullYear(), title: '', venue: '', city: '', type: 'group' });
      openEx = 0; saveAbout({ exhibitions: list }); drawEx(); var t = $('#ex-title'); if (t) t.focus();
    });
    var so = $('#abSignOut'); if (so) so.addEventListener('click', function () { window.SaoraStudio.signOut(); });
    drawEx();
    ['representation', 'installs', 'texts'].forEach(drawItems);
    drawCv();
    updateRail();
    $('#abAddRep').addEventListener('click', function () { addItem('representation', LISTCFG.representation.blank()); });
    $('#abAddText').addEventListener('click', function () { addItem('texts', LISTCFG.texts.blank()); });
    $('#abAddInst').addEventListener('click', function () {
      pickPhoto(false, function (dataUrl) {
        toast('Uploading the photo…');
        store.uploadPhoto(dataUrl).then(function (r) {
          addItem('installs', { id: 'i' + Date.now().toString(36), img: r.url, exhibition: '', credit: '' });
        }, function () { toast('The upload didn’t go through. Check your connection and try again.'); });
      });
    });
    var ct = $('#abCourtesy');
    ct.addEventListener('click', function () { var on = ct.getAttribute('aria-checked') !== 'true'; ct.setAttribute('aria-checked', String(on)); saveAbout({ courtesy: on }); });
    var su = $('#abSignup');
    su.addEventListener('click', function () {
      var on = su.getAttribute('aria-checked') !== 'true'; su.setAttribute('aria-checked', String(on)); saveAbout({ signup: on });
      toast(on ? 'The sign-up goes on your site when you publish.' : 'The sign-up comes off your site when you publish. Your list is kept.');
    });
    var sl = $('#abSignupLink');
    sl.addEventListener('change', function () { saveAbout({ signupLink: sl.value.trim() }); });
    drawSignups();
  }
  /* The people who signed up on the site, with a download for any mailing tool. */
  function drawSignups() {
    var box = $('#abSignups'); if (!box) return;
    box.innerHTML = '<p class="ab-hint">Loading your list…</p>';
    store.signups().then(function (list) {
      if (!list.length) { box.innerHTML = '<div class="ab2-empty"><span>No one has signed up yet.</span></div>'; return; }
      var day = function (iso) { return new Date(iso).toLocaleDateString(SaoraI18n.lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
      box.innerHTML = '<div class="ml-head"><span class="ml-n">' + list.length + (list.length === 1 ? ' person' : ' people') + '</span>' +
        '<button type="button" class="btn outline" id="abSignupCsv">Download list (CSV)</button></div>' +
        '<ul class="ml-list">' + list.slice(0, 50).map(function (x) {
          return '<li><span class="e" translate="no">' + esc(x.email) + '</span><span class="d">' + day(x.at) + '</span>' +
            '<button type="button" class="textbtn danger" data-unsub="' + esc(x.email) + '" aria-label="Remove ' + esc(x.email) + '">Remove</button></li>';
        }).join('') + '</ul>' +
        (list.length > 50 ? '<p class="ab-hint">Showing the newest 50. The download has everyone.</p>' : '') +
        '<p class="ab-hint">If someone asks to be taken off your list, remove them here and in any tool you copied the list into.</p>';
      $('#abSignupCsv').addEventListener('click', function () {
        store.signupsCsv().then(function (csv) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
          a.download = 'mailing-list.csv'; document.body.appendChild(a); a.click(); a.remove();
        }, function () { toast('The download didn’t work. Check your connection and try again.'); });
      });
      $$('[data-unsub]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          store.removeSignup(b.dataset.unsub).then(function () { toast('Removed from your list.'); drawSignups(); }, function () { toast('That didn’t work. Check your connection and try again.'); });
        });
      });
    }, function () { box.innerHTML = '<p class="ab-hint">Your list couldn’t load. Check your connection and try again.</p>'; });
  }
  /* Keep the "Reads as" lines, the paragraph count and the side menu in step with what's typed. */
  function abLive(k) {
    if (k === 'born' || k === 'based') { var r = $('#abBornR'), l = bornLine(); if (r) { r.hidden = !l; $('.v', r).textContent = l; } }
    if (k === 'availability') {
      var a = $('#abAvailR'), v = S.availability || '';
      if (a) { a.hidden = !v; $('.v', a).innerHTML = '<span class="dot" aria-hidden="true"></span>' + esc(v); }
      var parts = availParts(v);
      $$('[data-avail]').forEach(function (b) { b.setAttribute('aria-pressed', String(hasPart(parts, b.dataset.avail))); });
    }
    if (k === 'bio') { var n = $('#abBioN'); if (n) n.textContent = paraCount(S.bio); }
    updateRail();
  }
  function drawEx() {
    var box = $('#exList'); if (!box) return;
    box.innerHTML = exHtml();
    if ($('.ab2-rail')) updateRail();
    $$('.ex-sum', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var n = +b.closest('.ex').dataset.ex;
        openEx = openEx === n ? -1 : n;
        if (openEx < 0) sortEx();
        drawEx();
        var s = $('[data-ex="' + n + '"] .ex-sum'); if (s && openEx < 0) s.focus(); else { var t = $('#ex-title'); if (t) t.focus(); }
      });
    });
    if (openEx < 0) return;
    var e = exList()[openEx], ed = $('[data-ex="' + openEx + '"]', box);
    var put = function (k, v) { var list = exList().slice(); list[openEx] = Object.assign({}, list[openEx], (function () { var o = {}; o[k] = v; return o; })()); saveAbout({ exhibitions: list }); $('.ex-sum', ed).innerHTML = exLine(list[openEx]) + I.chev; };
    $$('[data-exf]', ed).forEach(function (inp) {
      inp.addEventListener('input', function () {
        var k = inp.dataset.exf, v = inp.value;
        if (k === 'year') { v = v.replace(/[^\d]/g, '').slice(0, 4); inp.value = v; v = v ? +v : null; }
        put(k, v);
      });
    });
    $$('[data-type]', ed).forEach(function (b) {
      b.addEventListener('click', function () {
        put('type', b.dataset.type);
        $$('[data-type]', ed).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
    var sel = $('#exSel', ed);
    sel.addEventListener('click', function () {
      var on = sel.getAttribute('aria-checked') !== 'true';
      sel.setAttribute('aria-checked', String(on)); put('selected', on);
    });
    $('#exDone').addEventListener('click', function () { var n = openEx; openEx = -1; sortEx(); drawEx(); var s = $('.ex-sum', $('#exList')); if (s) s.focus(); });
    $('#exRemove').addEventListener('click', function () {
      var acts = $('#exActs');
      acts.innerHTML = '<span class="ex-q">Remove ' + esc(e.title || 'this show') + '?</span><button type="button" class="btn" id="exKeep">Keep it</button><button type="button" class="btn danger" id="exDel">Remove</button>';
      $('#exKeep').focus();
      $('#exKeep').addEventListener('click', function () { drawEx(); });
      $('#exDel').addEventListener('click', function () {
        var list = exList().slice(); list.splice(openEx, 1); openEx = -1;
        saveAbout({ exhibitions: list }); drawEx(); toast('Removed. It comes off your site when you publish.');
        $('#abAddEx').focus();
      });
    });
  }
  // Newest first, once the artist has finished with a row (never while they're typing in it).
  function sortEx() {
    var list = exList().slice().sort(function (p, q) { return (q.year || 0) - (p.year || 0); });
    if (JSON.stringify(list) !== JSON.stringify(exList())) saveAbout({ exhibitions: list });
  }

  /* ---------- Appearance ---------- */
  var fontsLoaded = false;
  function loadPreviewFonts() {
    if (fontsLoaded) return; fontsLoaded = true;
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@540&family=Inter:wght@400&family=Fraunces:opsz,wght@9..144,460&family=Hanken+Grotesk:wght@400&family=Newsreader:opsz,wght@6..72,420&family=Archivo:wght@400&family=Bodoni+Moda:opsz,wght@6..96,560&family=Lora:wght@400&display=swap';
    document.head.appendChild(l);
  }
  function palettes() { return S.custom ? store.PALS.concat([Object.assign({ id: 'custom' }, S.custom)]) : store.PALS; }
  function pairOf(id) { return store.PAIRS.filter(function (p) { return p.id === id; })[0] || store.PAIRS[0]; }
  function palOf(id) { return palettes().filter(function (p) { return p.id === id; })[0] || store.PALS[0]; }
  function tagFor(on, isLive) { return on ? 'Selected' : isLive ? 'On your site' : ''; }

  /* A miniature of the artist's real home page: nav, statement hero with a featured work, a tight grid of
     works with captions and prices, an about line and a button. Enough type sizes (display, heading, body,
     caption, label) and colour roles (wall, ink, muted, accent, rule) to actually judge a combination.
     Sizes scale with the box it sits in (container query units), so the same markup serves the
     side panel, the phone and the full-screen Preview. */
  var SITE_WORDS = {
    en: { works: 'Works', exhibitions: 'Exhibitions', about: 'About', contact: 'Contact', paintings: 'Paintings', fallback: 'Paintings from the studio.', view: 'View the works', artist: 'About the artist', recent: 'Recent works', all: 'See all', sold: 'Sold', enquire: 'Enquire about a work' },
    es: { works: 'Obra', exhibitions: 'Exposiciones', about: 'Sobre', contact: 'Contacto', paintings: 'Pintura', fallback: 'Pintura desde el estudio.', view: 'Ver la obra', artist: 'Sobre la artista', recent: 'Obra reciente', all: 'Ver las', sold: 'Vendido', enquire: 'Consultar una obra' }
  };
  function siteHtml(cls) {
    var P = pairOf(S.appearance.pair), C = palOf(S.appearance.pal);
    var W = SITE_WORDS[S.siteLang === 'es' ? 'es' : 'en'];
    var works = S.works.filter(function (x) { return !x.hidden; });
    var hero = works[0], grid = works.slice(1, 9);
    var head = 'font-family:' + P.head + ';font-weight:' + P.w;
    var rule = 'color-mix(in srgb, ' + C.ink + ' 14%, transparent)';
    // Prices as the site shows them (the site's format, not the Studio's).
    var price = function (x) { return x.sold ? '<span class="sd" style="background:' + C.accent + '"></span>' + W.sold : x.nfs ? '' : cur() + Number(x.price || 0).toLocaleString('en-US'); };
    return '<div class="pv-site ' + (cls || '') + '" translate="no" style="background:' + C.bg + ';color:' + C.ink + ';font-family:' + P.body + ';--rule:' + rule + ';--muted:' + C.muted + ';--acc:' + C.accent + '">' +
      '<div class="pv-nav"><span class="n" style="' + head + '">' + esc(S.artistFull || S.artist) + '</span>' +
      '<span class="l"><span class="on">' + W.works + '</span><span>' + W.exhibitions + '</span><span>' + W.about + '</span><span>' + W.contact + '</span></span></div>' +
      (hero ? '<div class="pv-hero"><div class="tx"><span class="lab" style="color:' + C.accent + '">' + esc(S.location || W.paintings) + '</span>' +
        '<h2 style="' + head + '">' + esc(S.statement || W.fallback) + '</h2>' +
        '<p>' + esc(S.bio || '') + '</p>' +
        '<span class="cta"><span class="btn-f" style="background:' + C.accent + ';color:' + C.bg + '">' + W.view + '</span><span class="lnk">' + W.artist + '</span></span></div>' +
        '<figure class="fe"><img src="' + esc(hero.img) + '" alt=""><figcaption><span style="' + head + '">' + esc(hero.title) + '</span><span class="mu">' + esc([hero.medium, hero.year].filter(Boolean).join(', ')) + '</span></figcaption></figure></div>' : '') +
      '<div class="pv-sec"><span class="h3" style="' + head + '">' + W.recent + '</span><span class="all">' + W.all + ' ' + works.length + ' →</span></div>' +
      '<div class="pv-works">' + grid.map(function (x) {
        return '<div class="w"><div class="im"><img src="' + esc(x.thumb || x.img) + '" alt="" loading="lazy"></div>' +
          '<span class="t" style="' + head + '">' + esc(x.title) + '</span><span class="mu">' + esc(x.medium || '') + '</span><span class="pr">' + price(x) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="pv-foot"><span>© ' + esc(S.artistFull || S.artist) + '</span><span class="enq">' + W.enquire + '</span></div></div>';
  }

  /* The real site, restyled on the spot. Studio-connected sites carry a dormant script that wakes when
     opened with ?studio-preview=1 and applies whatever look we post to it (see the template's Base.astro).
     The demo studio (no real site of its own) keeps the drawn miniature. */
  var previewDev = 'desktop';
  function livePreviewUrl() {
    var dev = ''; try { dev = localStorage.getItem('saora-preview-url') || ''; } catch (e) {} // local testing only
    var base = dev || (store.live && S.siteUrl ? S.siteUrl : '');
    return base ? base.replace(/\/$/, '') + '/?studio-preview=1' : '';
  }
  function lookMessage() {
    var P = pairOf(S.appearance.pair), C = palOf(S.appearance.pal);
    return {
      type: 'saora-look', pairing: P.id, scheme: C.scheme || 'dark',
      colors: { paper: C.bg, 'paper-raised': C.raised || C.bg, ink: C.ink, 'ink-muted': C.muted, line: C.line || 'rgba(127,127,127,.18)', accent: C.accent }
    };
  }
  function sendLook() {
    var f = $('#pvFrame'); if (!f || !f.contentWindow) return;
    try { f.contentWindow.postMessage(lookMessage(), new URL(f.src).origin); } catch (e) {}
  }
  addEventListener('message', function (e) {
    var f = $('#pvFrame');
    if (e.data && e.data.type === 'saora-preview-ready' && f && e.source === f.contentWindow) sendLook();
  });
  // Fit the site into the preview box: a 1280px-wide desktop scaled down, or a 390px phone.
  function fitPreview() {
    var box = $('#pvBox'), f = $('#pvFrame'); if (!box || !f) return;
    var bw = box.clientWidth, bh = box.clientHeight;
    if (!isDesktop()) { f.style.cssText = 'width:100%;height:100%;transform:none;left:0'; return; }
    var W = previewDev === 'desktop' ? 1280 : 390, H = previewDev === 'desktop' ? 0 : 844;
    var s = previewDev === 'desktop' ? bw / W : Math.min(1, bh / H);
    var w = W * s;
    f.style.cssText = 'width:' + W + 'px;height:' + (bh / s) + 'px;transform:scale(' + s + ');left:' + Math.max(0, (bw - w) / 2) + 'px';
    box.classList.toggle('is-phone', previewDev === 'phone');
  }
  addEventListener('resize', fitPreview);

  function previewHtml(summary) {
    var url = livePreviewUrl();
    if (!url) {
      return '<div class="pv-head"><span class="micro">Your site, previewed</span><span class="sum" id="pvSum">' + esc(summary) + '</span></div>' +
        '<div class="pv"><div class="pv-chrome" aria-hidden="true">' + esc(S.siteUrl.replace(/^https?:\/\//, '')) + '</div><div id="pvMini">' + siteHtml('') + '</div></div>';
    }
    return '<div class="pv-head"><span class="micro">Your site, live preview</span><span class="sum" id="pvSum">' + esc(summary) + '</span></div>' +
      (isDesktop() ? '<div class="crop-seg pv-dev" role="group" aria-label="Preview size"><button type="button" data-dev="desktop" aria-pressed="' + (previewDev === 'desktop') + '">Desktop</button>' +
        '<button type="button" data-dev="phone" aria-pressed="' + (previewDev === 'phone') + '">Phone</button></div>' : '') +
      '<div class="pv pv-live"><div class="pv-chrome" aria-hidden="true">' + esc(S.siteUrl.replace(/^https?:\/\//, '')) + '</div>' +
      '<div class="pv-box" id="pvBox"><iframe id="pvFrame" src="' + esc(url) + '" title="Your site, dressed in the type and palette you’ve chosen"></iframe></div></div>' +
      '<p class="pv-note">Your real site, in the look you’ve picked. Tap around. It only changes for visitors when you publish.</p>';
  }

  function renderAppearance() {
    loadPreviewFonts();
    var P = pairOf(S.appearance.pair), C = palOf(S.appearance.pal), L = S.live.appearance;
    var summary = P.name + ' type on ' + C.name;
    var preview = previewHtml(summary);
    var typeCards = store.PAIRS.map(function (t) {
      var on = t.id === S.appearance.pair;
      return '<button type="button" class="opt type" data-pair="' + t.id + '" aria-pressed="' + on + '">' +
        '<span class="micro tag">' + tagFor(on, t.id === L.pair) + '</span>' +
        '<span class="aa" style="font-family:' + t.head + ';font-weight:' + t.w + '">Aa</span>' +
        '<span style="display:flex;flex-direction:column;gap:6px"><span class="nm" translate="no" style="font-family:' + t.body + '">' + t.name + '</span><span class="micro fn" translate="no">' + t.fonts + '</span></span></button>';
    }).join('');
    var palCard = function (p) {
      var on = p.id === S.appearance.pal;
      return '<button type="button" class="opt pal' + (p.id === 'custom' ? ' custom' : '') + '" data-pal="' + p.id + '" aria-pressed="' + on + '">' +
        '<span class="micro tag">' + tagFor(on, p.id === L.pal) + '</span>' +
        '<span class="strip" aria-hidden="true"><i style="background:' + p.bg + '"></i><i style="background:' + p.ink + '"></i><i style="background:' + p.accent + '"></i></span>' +
        '<span class="body">' +
        '<span class="nm"' + (p.id === 'custom' ? '' : ' translate="no"') + '>' + esc(p.name) + '</span><span class="micro ds">' + esc(p.desc) + '</span></span></button>';
    };
    var palCards = store.PALS.map(palCard).join('') + (S.custom ? palCard(Object.assign({ id: 'custom' }, S.custom)) +
      '<p class="custom-note">Custom palettes are set up by Saora. <a href="mailto:info@saora.co?subject=My%20site%20colours">Email us</a> to adjust.</p>' : '');
    // One preview only (an iframe must not load twice): top of the page on phones, side column on desktop.
    var desk = isDesktop();
    $('#main').innerHTML =
      '<div class="ap-wrap"><div>' +
      '<div class="head ap-intro"><span class="micro">How your site is dressed</span><h1>Appearance</h1><p class="lede">Every combination is designed by Saora.</p>' +
      '<div class="ap-live" id="apLive" role="status"' + (S.appearance.pair === L.pair && S.appearance.pal === L.pal ? ' hidden' : '') + '>' + liveLine() + '</div></div>' +
      (desk ? '' : '<div class="pv-mob">' + preview + '</div>') +
      '<section class="ap-sec" aria-labelledby="tyH"><h2 class="micro" id="tyH">Type</h2><div class="cards2">' + typeCards + '</div></section>' +
      '<section class="ap-sec" aria-labelledby="paH"><h2 class="micro" id="paH">Palette</h2><div class="cards2">' + palCards + '</div></section>' +
      '<p class="ap-foot">Choose one of each. Nothing changes on your site until you publish.</p>' +
      '</div>' + (desk ? '<div class="pv-col">' + preview + '</div>' : '') + '</div>';

    var frame = $('#pvFrame');
    if (frame) { frame.addEventListener('load', sendLook); fitPreview(); }
    $$('[data-dev]').forEach(function (b) {
      b.addEventListener('click', function () {
        previewDev = b.dataset.dev;
        $$('[data-dev]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        fitPreview();
      });
    });
    var refresh = function () {
      var P2 = pairOf(S.appearance.pair), C2 = palOf(S.appearance.pal), L2 = S.live.appearance;
      var bar = $('#apLive'), same = S.appearance.pair === L2.pair && S.appearance.pal === L2.pal;
      if (bar) { bar.hidden = same; if (!same) { bar.innerHTML = liveLine(); wireKeep(); } }
      $$('[data-pair]').forEach(function (b) { var on = b.dataset.pair === S.appearance.pair; b.setAttribute('aria-pressed', String(on)); $('.tag', b).textContent = tagFor(on, b.dataset.pair === L2.pair); });
      $$('[data-pal]').forEach(function (b) { var on = b.dataset.pal === S.appearance.pal; b.setAttribute('aria-pressed', String(on)); $('.tag', b).textContent = tagFor(on, b.dataset.pal === L2.pal); });
      var sum = $('#pvSum'); if (sum) sum.textContent = P2.name + ' type on ' + C2.name;
      if (frame) sendLook(); else { var mini = $('#pvMini'); if (mini) mini.innerHTML = siteHtml(''); }
    };
    // Choosing only restyles; the page (and the live preview in it) stays put.
    var setAp = function (p) {
      var before = Object.assign({}, S.appearance); Object.assign(S.appearance, p);
      refresh(); renderPubbar();
      store.setAppearance(p).catch(function () { S.appearance = before; saveFailed(); refresh(); renderPubbar(); });
    };
    $$('[data-pair]').forEach(function (b) { b.addEventListener('click', function () { setAp({ pair: b.dataset.pair }); }); });
    $$('[data-pal]').forEach(function (b) { b.addEventListener('click', function () { setAp({ pal: b.dataset.pal }); }); });
    // Back to what visitors see now, in one tap.
    function wireKeep() {
      var k = $('#apKeep'); if (!k) return;
      k.addEventListener('click', function () {
        var L3 = S.live.appearance; setAp({ pair: L3.pair, pal: L3.pal });
        toast('Back to the look on your site.');
        var first = $('[data-pair][aria-pressed="true"]'); if (first) first.focus();
      });
    }
    wireKeep();
  }
  /* "New look: X · On your site now: Y · Keep live look", shown only while they differ. */
  function liveLine() {
    var L = S.live.appearance;
    // Names stay untranslated, so join them with a dot rather than an English "on".
    var now = pairOf(S.appearance.pair).name + ' · ' + palOf(S.appearance.pal).name;
    var live = pairOf(L.pair).name + ' · ' + palOf(L.pal).name;
    return '<span class="ap-live-new"><span class="micro">New look</span><b translate="no">' + esc(now) + '</b></span>' +
      '<span class="ap-live-now"><span class="micro">On your site now</span><span translate="no">' + esc(live) + '</span></span>' +
      '<button type="button" class="btn" id="apKeep">Keep live look</button>';
  }

  /* ---------- Publish ---------- */
  var pubT;
  function renderPubbar() {
    var bar = $('#pubbar');
    if (location.hash.indexOf('#add') === 0) { bar.hidden = true; return; }
    if (pub === 'publishing') {
      bar.hidden = false; bar.classList.remove('leaving');
      bar.innerHTML = '<span class="progress" aria-hidden="true" style="animation-duration:' + store.publishEta + 's"></span><div class="txt" role="status"><span class="micro">Publishing</span><span class="line">Publishing… your site updates in ' + (store.live ? 'a minute or two' : 'about a minute') + '</span></div>' +
        '<button type="button" class="btn fill" disabled>Publish</button>';
      return;
    }
    if (pub === 'published') {
      bar.hidden = false;
      bar.innerHTML = '<div class="done" role="status">' + I.check + (pubSlow ? 'Saved. Your site will update in a few minutes' : 'Live on your site') + '</div><a class="textbtn" href="' + esc(S.siteUrl) + '" target="_blank" rel="noopener" style="text-decoration:none">View your site ↗</a>';
      return;
    }
    var p = store.pending(S);
    if (!p.length) { bar.hidden = true; return; }
    var apOnly = p.length === 1 && p[0] === 'new appearance';
    bar.hidden = false; bar.classList.remove('leaving');
    bar.innerHTML = '<div class="txt"><span class="micro">' + (apOnly ? 'New appearance · not yet live' : 'Waiting to publish') + '</span><span class="line">' + esc(apOnly ? pairOf(S.appearance.pair).name + ' type on ' + palOf(S.appearance.pal).name : p.join(' · ')) + '</span></div>' +
      '<div class="acts"><button type="button" class="textbtn" id="bPreview">Preview</button><button type="button" class="btn fill" id="bPublish">Publish</button></div>';
    $('#bPreview').addEventListener('click', openPreview);
    $('#bPublish').addEventListener('click', doPublish);
  }
  function doPublish() {
    pub = 'publishing'; renderPubbar();
    store.publish().then(function (fresh) {
      pubSlow = !!fresh._slow; delete fresh._slow;
      S = fresh; useCurrency(); pub = 'published'; route();
      clearTimeout(pubT);
      pubT = setTimeout(function () {
        var bar = $('#pubbar'); bar.classList.add('leaving');
        setTimeout(function () { pub = 'idle'; renderPubbar(); }, 400);
      }, 4000);
    }).catch(function () { pub = 'idle'; renderPubbar(); toast('Couldn’t publish just now. Your changes are safe; try again in a minute.'); });
  }
  function openPreview() {
    var m = $('#modal'), C = palOf(S.appearance.pal);
    m.innerHTML = '<div class="wall-bar"><span class="micro" style="color:var(--muted)">Preview · how your site will look</span><button type="button" class="iconbtn" id="mClose" aria-label="Close preview">' + I.x + '</button></div>' + siteHtml('wall-site');
    m.style.background = C.bg; m.hidden = false; document.body.style.overflow = 'hidden';
    $('#mClose').addEventListener('click', closeModal); $('#mClose').focus();
  }
  var modalReturn = null, modalCleanup = null;
  function closeModal() {
    var m = $('#modal'); if (m.hidden) return;
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    m.hidden = true; m.innerHTML = ''; m.setAttribute('aria-label', 'Preview');
    if ($('#drawer').hidden || isDesktop()) document.body.style.overflow = '';
    var b = modalReturn && document.body.contains(modalReturn) ? modalReturn : $('#bPreview');
    modalReturn = null;
    if (b) b.focus();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('#modal').hidden) closeModal();
    else if (!$('#drawer').hidden) closeToWorks();
  });

  /* ---------- boot ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function useCurrency() { if (window.SaoraI18n) SaoraI18n.currency = (S && S.siteCurrency) || 'EUR'; }
  function reload() { return store.load().then(function (s) { S = s; useCurrency(); route(); }); }
  var mq = matchMedia('(min-width: 1080px)'), wasDesk = mq.matches;
  addEventListener('resize', function () { if (mq.matches !== wasDesk) { wasDesk = mq.matches; route(); } });
  // EN · ES: remembered on this device and in the artist's studio, then the Studio redraws in that language.
  $$('.langsw [data-lang]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === SaoraI18n.lang));
    b.addEventListener('click', function () {
      var l = b.dataset.lang;
      if (l === SaoraI18n.lang) return;
      SaoraI18n.set(l, true);
      var saved = S && store.setUiLang ? store.setUiLang(l) : Promise.resolve();
      saved.then(function () { location.reload(); }, function () { location.reload(); });
    });
  });
  store.load().then(function (s) {
    S = s;
    useCurrency();
    // A studio remembers its artist's language: on a new device, switch to it.
    if (store.live && S.uiLang && S.uiLang !== SaoraI18n.lang) { SaoraI18n.set(S.uiLang); return; }
    // (Only a tap on EN · ES saves a language to the studio. Until then each device follows its phone, so whoever
    //  opens the link first, e.g. Saora testing it, doesn't decide the artist's language.)
    $('#viewSite').href = S.siteUrl;
    // Sign in only shows in the demo, and only once email sign-in is switched on (until then it would just fail).
    $('#signinLink').hidden = true;
    if (!store.live) fetch('/api/signin').then(function (r) { return r.json(); }).then(function (d) { $('#signinLink').hidden = !d.enabled; }, function () {});
    route();
  }, function (e) {
    // Live mode only: the private link was wrong or has been switched off, or the studio isn't set up yet.
    $('#pubbar').hidden = true;
    var st = e && e.status, link = st === 401 || st === 410 || st === 400;
    $('#main').innerHTML = '<div class="head"><h1>' + (st === 410 ? 'That sign-in link has expired' : link ? 'This sign-in link isn’t working' : 'Your studio couldn’t load') + '</h1>' +
      '<p>' + (link ? 'Links work once, for 20 minutes. <a href="#signin" id="bootSignin">Get a new link</a>, or ask James for your private link.' : 'Check your connection and try again in a minute.') + '</p></div>';
    var bs = $('#bootSignin');
    if (bs) bs.addEventListener('click', function (ev) { ev.preventDefault(); store.signOut(); location.hash = '#signin'; location.reload(); });
  });
  window.SaoraStudio = {
    reset: function () { store.reset(); localStorage.removeItem('saora-studio-ui'); location.hash = '#works'; location.reload(); },
    signOut: function () { store.signOut(); location.href = location.pathname; }
  };
})();
