/* Saora Studio — the data layer.
   The UI (app.js) only ever talks to `SaoraStore`. Every call returns a Promise, so the local
   implementation below (localStorage) can be swapped for the real one (Netlify Functions writing the
   artist's sheet + Drive, Publish = build hook) without touching a line of UI.

   Shape:
     studio  = { artist, siteUrl, works[], appearance {pair, pal}, custom? {name, bg, ink, muted, accent}, live }
     work    = { id, title, img, year, medium, size, price, series, desc, sold, hidden, draft }
     live    = what the site shows right now: { works: {id: work}, order: [id], appearance }
*/
(function () {
  'use strict';

  var KEY = 'saora-studio-v2';
  var IMG = 'img/';

  /* Two modes, same API:
     - demo (no key): sample studio in this browser's localStorage. What the public link shows.
     - live (opened with ?key=… from a private sign-in link): the artist's real studio via /api. */
  var KEYSTORE = 'saora-studio-key';
  var API_KEY = (function () {
    var q = new URLSearchParams(location.search), k = q.get('key');
    try {
      if (k) {
        localStorage.setItem(KEYSTORE, k);
        q.delete('key');
        var qs = q.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      }
      return k || localStorage.getItem(KEYSTORE);
    } catch (e) { return k; }
  })();
  var LIVE = !!API_KEY;
  function api(method, path, body, type) {
    var h = { Authorization: 'Bearer ' + API_KEY };
    if (body !== undefined) h['Content-Type'] = type || 'application/json';
    return fetch(path, { method: method, headers: h, body: body, cache: 'no-store' }).then(function (r) {
      if (!r.ok) { var e = new Error(r.status === 401 ? 'signed-out' : 'http-' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }

  /* The curated menu. These ids are the SAME ones the Saora templates render (data-pairing / palette),
     so whatever the artist picks here is something their site can actually wear. Never free values. */
  var PAIRS = [
    { id: 'white-cube', name: 'White cube', fonts: 'Schibsted · Inter', head: "'Schibsted Grotesk', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", w: 540 },
    { id: 'print-room', name: 'Print room', fonts: 'Fraunces · Hanken', head: "'Fraunces', Georgia, serif", body: "'Hanken Grotesk', system-ui, sans-serif", w: 460 },
    { id: 'reading-room', name: 'Reading room', fonts: 'Newsreader · Archivo', head: "'Newsreader', Georgia, serif", body: "'Archivo', system-ui, sans-serif", w: 420 },
    { id: 'catalogue', name: 'Catalogue', fonts: 'Bodoni · Lora', head: "'Bodoni Moda', Didot, Georgia, serif", body: "'Lora', Georgia, serif", w: 560 }
  ];
  var PALS = [
    { id: 'gesso', name: 'Gesso', desc: 'Warm white walls', bg: '#F6F1E7', raised: '#EFE7D8', ink: '#1C1814', muted: '#6E675C', line: 'rgba(28,24,20,.12)', accent: '#B0502B', scheme: 'light' },
    { id: 'limestone', name: 'Limestone', desc: 'Cool grey walls', bg: '#EFEFED', raised: '#E6E6E3', ink: '#141414', muted: '#6E6E6E', line: 'rgba(20,20,20,.11)', accent: '#46605E', scheme: 'light' },
    { id: 'umber', name: 'Umber', desc: 'Dark walls, brass', bg: '#14120F', raised: '#1D1A16', ink: '#E9E2D6', muted: '#9B968D', line: 'rgba(233,226,214,.14)', accent: '#BE9057', scheme: 'dark' },
    { id: 'porcelain', name: 'Porcelain', desc: 'Pure white walls', bg: '#FFFFFF', raised: '#F4F4F3', ink: '#101010', muted: '#6E6E6E', line: 'rgba(16,16,16,.10)', accent: '#2F4A8C', scheme: 'light' }
  ];

  /* The site's words the artist edits on the About tab. Name and design stay with Saora. */
  var ABOUT = ['statement', 'bio', 'availability', 'email', 'instagram', 'exhibitions'];
  function aboutOf(s) { var o = {}; ABOUT.forEach(function (k) { o[k] = k === 'exhibitions' ? (s[k] || []) : (s[k] || ''); }); return o; }

  function slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'work'; }
  function w(title, img, year, price, medium, size, series, desc, extra) {
    return Object.assign({ id: slug(title), title: title, img: IMG + img, year: year, price: price, medium: medium, size: size, series: series, desc: desc, sold: false, hidden: false, draft: false }, extra || {});
  }
  function seed() {
    var works = [
      w('Angel of Spring', 'angel-of-spring.webp', 2026, 2100, 'Oil on canvas', '80 × 120 cm', 'Fire and Feather', '', { draft: true }),
      w('The Phoenix', 'the-phoenix.webp', 2024, 2400, 'Oil on canvas', '80 × 100 cm', 'Fire and Feather', 'A phoenix rising through warm ochres and burnt reds. Painted in the Valencia studio, spring 2024.'),
      w('Summer', 'summer.webp', 2023, 1650, 'Oil on canvas', '60 × 80 cm', 'Valencia light', '', { sold: true }),
      w('Golden Day', 'golden-day.webp', 2024, 980, 'Oil on board', '45 × 60 cm', 'Valencia light', ''),
      w('Luna', 'luna.jpg', 2022, 480, 'Oil on paper', '30 × 45 cm', 'Night studies', ''),
      w('Cherry Fields', 'cherry-fields.webp', 2023, 1900, 'Oil on canvas', '70 × 100 cm', 'Orchards', '', { sold: true }),
      w('Portrait of a Woman', 'portrait-of-woman.webp', 2021, 1200, 'Oil on canvas', '50 × 70 cm', 'Portraits', ''),
      w('Golden Girl', 'golden-girl.webp', 2024, 1450, 'Oil on canvas', '60 × 85 cm', 'Portraits', ''),
      w('Dreaming', 'dreaming.webp', 2022, 760, 'Oil on board', '60 × 45 cm', 'Night studies', ''),
      w('Covered Window', 'covered-window.webp', 2023, 1100, 'Oil on canvas', '75 × 60 cm', 'Interiors', ''),
      w('Boat on the Lake', 'boat-on-lake.webp', 2021, 640, 'Oil on paper', '35 × 50 cm', 'Albufera', '', { sold: true }),
      w('Birds of Paradise', 'birds-of-paradise.webp', 2024, 2200, 'Oil on canvas', '80 × 120 cm', 'Fire and Feather', ''),
      w('Two Boats', 'two-boats.webp', 2020, 520, 'Oil on board', '55 × 40 cm', 'Albufera', '')
    ];
    var appearance = { pair: 'reading-room', pal: 'custom' };
    var studio = {
      artist: 'Adele',
      artistFull: 'Adele Mohsenin',
      location: 'Painter · Valencia',
      statement: 'Portraits, Persian miniatures and landscapes, painted in Valencia.',
      bio: 'Born in Tehran and trained in Persian miniature, Adele paints portraits and landscapes that blend Persian and Spanish influences.',
      siteUrl: 'https://adele-mohsenin.com',
      availability: 'Commissions open',
      email: 'studio@example.com',
      instagram: '',
      exhibitions: [
        { year: 2026, title: 'Top Selection Barcelona', venue: 'Picasso Museum', city: 'Barcelona, Spain', type: 'group' },
        { year: 2026, title: 'Russafart Coto Público de Arte', venue: '7th Art Gallery', city: 'Valencia, Spain', type: 'group' },
        { year: 2026, title: 'Vuelo', venue: 'Saya Cultural de Abasto', city: 'Valencia, Spain', type: 'solo' },
        { year: 2025, title: 'Premio Artista d’Europa', venue: 'Scuola Grande San Giovanni', city: 'Venice, Italy', type: 'group' }
      ],
      works: works,
      appearance: appearance,
      custom: { name: 'Your colours', desc: 'Designed for you', bg: '#04556f', ink: '#EEF6F8', muted: '#B8D3DB', accent: '#E6BC85' },
      live: null
    };
    studio.live = snapshot(studio);
    // One pending change, like the design: Covered Window was €1,050 on the wall.
    studio.live.works['covered-window'].price = 1050;
    return studio;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function snapshot(s) {
    var m = {}, order = [];
    s.works.forEach(function (x) { if (!x.draft) { m[x.id] = clone(x); order.push(x.id); } });
    return { works: m, order: order, appearance: clone(s.appearance), about: clone(aboutOf(s)) };
  }

  var state = null;
  function read() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && s.works ? s : null; } catch (e) { return null; } }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; } // quota — photos are data URLs in the local version
  }
  function ensure() {
    if (!state) {
      state = read() || seed();
      var d = seed(); // fill fields added after a studio was first saved on this device
      ['artistFull', 'location', 'statement', 'bio', 'availability', 'email', 'instagram', 'exhibitions'].forEach(function (k) { if (state[k] === undefined) state[k] = d[k]; });
      if (state.live && !state.live.about) state.live.about = clone(aboutOf(state));
    }
    return state;
  }
  function find(id) { var s = ensure(); for (var i = 0; i < s.works.length; i++) if (s.works[i].id === id) return s.works[i]; return null; }
  function ok(v) { return Promise.resolve(v === undefined ? clone(state) : v); }
  function fail(msg) { return Promise.reject(new Error(msg)); }
  /* Live saves go out one at a time, in order, each carrying the whole list of works (small, and
     it means a later save can never be overtaken by an earlier one). If a save fails, the store
     re-reads the server so it matches what the UI puts back. */
  var chain = Promise.resolve(), waiting = null;
  function persist(v) {
    if (!LIVE) return write() ? ok(v) : fail('storage-full');
    // Typing fires many saves; they share one waiting request, which sends whatever is newest when it goes.
    if (!waiting) {
      waiting = chain.then(function () {
        waiting = null;
        return api('PUT', '/api/studio', JSON.stringify({ works: state.works, appearance: state.appearance, about: aboutOf(state) }));
      });
      chain = waiting.catch(function () {});
    }
    var p = waiting;
    return p.then(function () { return v === undefined ? clone(state) : v; }, function (e) {
      return api('GET', '/api/studio').then(function (d) { state = d; }, function () {}).then(function () { throw e; });
    });
  }
  /* After Publish, the site rebuilds (about a minute). Its studio-version.json says which publish it shows. */
  function waitLive(id) {
    var url = String(state.siteUrl || '').replace(/\/$/, '') + '/studio-version.json', t0 = Date.now();
    return new Promise(function (res) {
      function next() { if (Date.now() - t0 > 6 * 60 * 1000) res(false); else setTimeout(tick, 5000); }
      function tick() {
        fetch(url + '?t=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) { if (j && j.publishId === id) res(true); else next(); }, next);
      }
      setTimeout(tick, 15000);
    });
  }
  function uniqueId(title) {
    var base = slug(title), id = base, n = 2;
    while (find(id)) id = base + '-' + (n++);
    return id;
  }

  /* Plain-words diff of what the next Publish will change. */
  function pending(s) {
    s = s || ensure();
    var find = function (id) { for (var i = 0; i < s.works.length; i++) if (s.works[i].id === id) return s.works[i]; return null; };
    var add = 0, price = 0, sold = 0, hid = 0, shown = 0, edits = 0;
    var FIELDS = ['title', 'year', 'medium', 'size', 'series', 'desc', 'img'];
    s.works.forEach(function (x) {
      var l = s.live.works[x.id];
      if (x.draft || !l) { if (!x.hidden) add++; return; }
      if (l.price !== x.price) price++;
      if (l.sold !== x.sold) sold++;
      if (!l.hidden && x.hidden) hid++;
      if (l.hidden && !x.hidden) shown++;
      if (FIELDS.some(function (k) { return String(l[k] || '') !== String(x[k] || ''); })) edits++;
    });
    var removed = s.live.order.filter(function (id) { return !find(id); }).length;
    var liveOrder = s.live.order.filter(function (id) { return find(id); }).join(',');
    var nowOrder = s.works.filter(function (x) { return s.live.works[x.id]; }).map(function (x) { return x.id; }).join(',');
    var out = [];
    var n = function (k, one, many) { if (k) out.push(k + ' ' + (k === 1 ? one : many)); };
    n(add, 'new work', 'new works');
    n(price, 'price change', 'price changes');
    n(sold, 'marked sold', 'marked sold');
    n(edits, 'work edited', 'works edited');
    n(hid, 'hidden', 'hidden');
    n(shown, 'back on show', 'back on show');
    n(removed, 'removed', 'removed');
    if (liveOrder !== nowOrder) out.push('new hanging order');
    if (s.live.appearance.pair !== s.appearance.pair || s.live.appearance.pal !== s.appearance.pal) out.push('new appearance');
    var la = s.live.about || {}, na = aboutOf(s);
    if (JSON.stringify(la.exhibitions || []) !== JSON.stringify(na.exhibitions)) out.push('exhibitions updated');
    if (['statement', 'bio', 'availability', 'email', 'instagram'].some(function (k) { return (la[k] || '') !== na[k]; })) out.push('About edited');
    return out;
  }

  window.SaoraStore = {
    PAIRS: PAIRS,
    PALS: PALS,
    slug: slug,

    live: LIVE,
    /* Seconds the Publish progress bar runs for. */
    publishEta: LIVE ? 75 : 1.8,

    load: function () {
      if (!LIVE) { ensure(); return ok(); }
      return api('GET', '/api/studio').then(function (d) {
        state = d;
        // Studios published before the About tab existed: treat today's words as what's live.
        if (state.live && !state.live.about) state.live.about = clone(aboutOf(state));
        return clone(state);
      });
    },
    /* Pure: works on whatever studio object the UI holds, so it stays right under optimistic updates. */
    pending: function (s) { return pending(s); },

    updateWork: function (id, patch) {
      var x = find(id); if (!x) return fail('not-found');
      Object.keys(patch).forEach(function (k) { x[k] = patch[k]; });
      return persist(clone(x));
    },
    addWork: function (fields) {
      var s = ensure();
      var x = Object.assign({ id: uniqueId(fields.title || 'Untitled'), title: 'Untitled', img: '', year: new Date().getFullYear(), price: 0, medium: '', size: '', series: '', desc: '', sold: false, hidden: false, draft: true }, fields);
      s.works.unshift(x);
      return persist(clone(x)).catch(function (e) { s.works.shift(); throw e; });
    },
    deleteWork: function (id) {
      var s = ensure(); s.works = s.works.filter(function (x) { return x.id !== id; });
      return persist();
    },
    reorder: function (ids) {
      var s = ensure();
      s.works.sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); });
      return persist();
    },
    ABOUT: ABOUT,
    updateAbout: function (patch) {
      var s = ensure();
      Object.keys(patch).forEach(function (k) { if (ABOUT.indexOf(k) >= 0) s[k] = clone(patch[k]); });
      return persist();
    },
    setAppearance: function (patch) {
      var s = ensure(); Object.assign(s.appearance, patch);
      return persist();
    },
    series: function () {
      var seen = {}, out = [];
      ensure().works.forEach(function (x) { if (x.series && !seen[x.series]) { seen[x.series] = 1; out.push(x.series); } });
      return out.sort();
    },

    /* Photos: the product version uploads to the artist's Drive via a function and gets back a URL.
       Locally the downscaled data URL is the "upload". */
    uploadPhoto: function (dataUrl) {
      if (LIVE) {
        return fetch(dataUrl).then(function (r) { return r.blob(); })
          .then(function (b) { return api('POST', '/api/photo', b, b.type || 'image/jpeg'); });
      }
      if (/[?&]fail=upload/.test(location.search)) return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('network')); }, 700); });
      return new Promise(function (res) { setTimeout(function () { res({ url: dataUrl }); }, 450); });
    },

    /* Publish: live = /api/publish (snapshot + the site's build hook), then wait for the site to show it. */
    publish: function () {
      if (LIVE) {
        return chain.then(function () { return api('POST', '/api/publish'); }).then(function (r) {
          state = r.doc;
          var fresh = clone(state);
          if (!r.building) { fresh._slow = true; return fresh; }
          return waitLive(r.publishId).then(function (done) { if (!done) fresh._slow = true; return fresh; });
        });
      }
      var s = ensure();
      return new Promise(function (res) {
        setTimeout(function () {
          s.works.forEach(function (x) { x.draft = false; });
          s.live = snapshot(s);
          write(); res(clone(s));
        }, 1800);
      });
    },

    reset: function () { localStorage.removeItem(KEY); state = null; },
    signOut: function () { try { localStorage.removeItem(KEYSTORE); } catch (e) {} }
  };
})();
