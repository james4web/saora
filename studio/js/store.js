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

  var KEY = 'saora-studio-v3'; // v3: demo is Maren Holt (public-domain watercolours), not a client's work
  var IMG = 'img/';

  /* Two modes, same API:
     - demo (no key): sample studio in this browser's localStorage. What the public link shows.
     - live (opened with ?key=… from a private sign-in link): the artist's real studio via /api. */
  // Live is entered by a private link (?key=…) or an emailed sign-in link (?signin=…, swapped once for a key
  // that stays on this device). Both are removed from the address bar straight away.
  var KEYSTORE = 'saora-studio-key';
  var SIGNIN = null;
  var API_KEY = (function () {
    var q = new URLSearchParams(location.search), k = q.get('key');
    SIGNIN = q.get('signin');
    try {
      if (k) localStorage.setItem(KEYSTORE, k);
      if (k || SIGNIN) {
        q.delete('key'); q.delete('signin');
        var qs = q.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      }
      return k || localStorage.getItem(KEYSTORE);
    } catch (e) { return k; }
  })();
  var LIVE = !!(API_KEY || SIGNIN);
  // Sample sign-ups for the demo (kept for this visit only).
  var DEMO_SIGNUPS = [
    { email: 'anna.berg@example.com', at: '2026-10-24T10:12:00Z' },
    { email: 'tom.collector@example.com', at: '2026-10-19T18:40:00Z' },
    { email: 'gallery.nord@example.com', at: '2026-10-02T09:05:00Z' }
  ];
  function api(method, path, body, type) {
    var h = API_KEY ? { Authorization: 'Bearer ' + API_KEY } : {};
    if (body !== undefined) h['Content-Type'] = type || 'application/json';
    return fetch(path, { method: method, headers: h, body: body, cache: 'no-store' }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) { var e = new Error(r.status === 401 ? 'signed-out' : (data && data.error) || 'http-' + r.status); e.status = r.status; e.body = data; throw e; }
        return data;
      });
    });
  }
  function redeemSignin() {
    if (!SIGNIN) return Promise.resolve();
    var t = SIGNIN; SIGNIN = null;
    return api('POST', '/api/signin/verify', JSON.stringify({ token: t })).then(function (r) {
      API_KEY = r.key;
      try { localStorage.setItem(KEYSTORE, r.key); } catch (e) {}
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

  /* The site's words the artist edits on the About tab. Name and design stay with Saora.
     The art-world extras (born and based, galleries, CV, installation views, texts) are optional. */
  var ABOUT = ['statement', 'bio', 'availability', 'email', 'instagram', 'exhibitions',
    'born', 'based', 'representation', 'courtesy', 'cv', 'installs', 'texts', 'signup', 'signupLink'];
  var LISTS = ['exhibitions', 'representation', 'installs', 'texts'];
  function aboutOf(s) {
    var o = {};
    ABOUT.forEach(function (k) { o[k] = LISTS.indexOf(k) >= 0 ? (s[k] || []) : k === 'courtesy' || k === 'signup' ? !!s[k] : (s[k] || ''); });
    return o;
  }

  function slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'work'; }
  function w(title, img, year, price, medium, size, series, desc, extra) {
    return Object.assign({ id: slug(title), title: title, img: IMG + img, year: year, price: price, medium: medium, size: size, series: series, desc: desc, sold: false, hidden: false, draft: false }, extra || {});
  }
  function seed() {
    // Demo: Charles Rennie Mackintosh's late watercolours (public domain), hung as "Maren Holt".
    var works = [
      w('The Little Bay, Port-Vendres', 'the-little-bay-port-vendres-1927.webp', 2026, 1850, 'Watercolour on paper', '38 × 38 cm', 'Ports & Harbours', '', { draft: true }),
      w('La Rue du Soleil, Port-Vendres', 'la-rue-du-soleil-port-vendres-1927.webp', 2025, 2400, 'Watercolour on paper', '46 × 44 cm', 'Ports & Harbours', 'The harbour street in the flat light of midday, painted over three mornings from the quay.'),
      w('Collioure', 'collioure-1925.webp', 2024, 1650, 'Watercolour on paper', '36 × 45 cm', 'Ports & Harbours', '', { sold: true }),
      w('The Lighthouse, Cap Béar', 'the-lighthouse-cap-bear.webp', 2025, 980, 'Watercolour and gouache on paper', '36 × 50 cm', 'Ports & Harbours', ''),
      w('Port-Vendres, la Ville', 'port-vendres-la-ville-1925.webp', 2024, 1400, 'Watercolour on paper', '45 × 44 cm', 'Ports & Harbours', ''),
      w('A Hill Town in Southern France', 'a-hill-town-in-southern-france-1925.webp', 2025, 1900, 'Watercolour on paper', '44 × 44 cm', 'Hill Towns', '', { sold: true }),
      w('Slate Roofs', 'slate-roofs-1925.webp', 2023, 1200, 'Watercolour on paper', '52 × 38 cm', 'Hill Towns', ''),
      w('Palalda, Pyrénées-Orientales', 'palalda-pyrenees-orientales-1925.webp', 2024, 1450, 'Watercolour on paper', '44 × 44 cm', 'Hill Towns', ''),
      w('The Village of La Llagonne', 'the-village-of-la-llagonne-1925.webp', 2023, 760, 'Watercolour on paper', '44 × 44 cm', 'Hill Towns', ''),
      w('Mont Alba', 'mont-alba-1925.webp', 2024, 1100, 'Watercolour on paper', '38 × 44 cm', 'The High Country', ''),
      w('The Road through the Rocks', 'the-road-through-the-rocks-fort-mailly-1925.webp', 2023, 640, 'Watercolour on paper', '36 × 50 cm', 'The High Country', '', { sold: true }),
      w('A Spanish Farm', 'a-spanish-farm-1925.webp', 2025, 2200, 'Watercolour and gouache on paper', '36 × 50 cm', 'The High Country', ''),
      w('The Rock, Anse de Béar', 'the-rock-anse-bear-1925.webp', 2022, 520, 'Watercolour on paper', '38 × 46 cm', 'Ports & Harbours', '')
    ];
    var appearance = { pair: 'reading-room', pal: 'custom' };
    var studio = {
      artist: 'Maren',
      artistFull: 'Maren Holt',
      location: 'Watercolourist · Copenhagen',
      statement: "Paintings made from direct observation: light on water, the geometry of southern towns, the particular silence of a harbour at midday.",
      bio: "Maren Holt is a Danish watercolourist whose work is shaped by long periods of travel through southern Europe. Working outdoors and in small formats, she builds images from close observation: the colour of rendered walls in afternoon light, reflections in harbour water, the compressed perspective of a hill town seen from the road below.\n\nHer practice is organised in series: sustained bodies of work made by returning to the same places across seasons and years. A series may take three summers to finish; some are never finished, only paused. The paintings are made on location and rarely touched afterwards. What the day gave is what remains.\n\nHer work has been exhibited in Copenhagen, Edinburgh and Marseille, and is held in private collections across Europe. She works from Copenhagen and is usually somewhere else.",
      siteUrl: 'https://saora-studio-test.netlify.app',
      siteLang: 'en',
      availability: 'Prints available · commissions open',
      email: 'studio@example.com',
      instagram: '',
      born: '1979, Aarhus',
      based: 'Copenhagen',
      representation: [{ gallery: 'Galleri Nord', city: 'Copenhagen', link: '' }],
      courtesy: false,
      cv: '',
      installs: [],
      texts: [{ title: 'The slow eye: Maren Holt\u2019s harbours', author: 'Ida Brandt', publication: 'Kunst Quarterly', year: 2026, link: '' }],
      exhibitions: [{"year":2026,"title":"Slow Looking","venue":"Galleri Nord","city":"Copenhagen","type":"solo"},{"year":2025,"title":"Southern Light","venue":"Open Eye Gallery","city":"Edinburgh","type":"group"},{"year":2024,"title":"Ports & Harbours","venue":"Galerie du Midi","city":"Marseille","type":"solo"},{"year":2023,"title":"Painted from Life","venue":"Albany Street Projects","city":"London","type":"group"}],
      works: works,
      appearance: appearance,
      custom: { name: 'Your colours', desc: 'Designed for you', bg: '#04556f', ink: '#EEF6F8', muted: '#B8D3DB', accent: '#E6BC85' },
      live: null
    };
    studio.live = snapshot(studio);
    // One pending change, like the design: Mont Alba was €1,050 on the wall.
    studio.live.works['mont-alba'].price = 1050;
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
      ['artistFull', 'location'].concat(ABOUT).forEach(function (k) { if (state[k] === undefined) state[k] = d[k]; });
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
  var chain = Promise.resolve(), waiting = null, lastErr = null;
  function persist(v) {
    if (!LIVE) return write() ? ok(v) : fail('storage-full');
    // Typing fires many saves; they share one waiting request, which sends whatever is newest when it goes.
    if (!waiting) {
      waiting = chain.then(function () {
        waiting = null;
        return api('PUT', '/api/studio', JSON.stringify({ rev: state.rev, works: state.works, appearance: state.appearance, about: aboutOf(state), uiLang: state.uiLang }))
          .then(function (r) { if (r && r.rev) state.rev = r.rev; return r; });
      });
      chain = waiting.catch(function () {});
    }
    var p = waiting;
    return p.then(function () { return v === undefined ? clone(state) : v; }, function (e) {
      lastErr = e;
      // Another device saved first: take its version (the server sends it) rather than overwrite it.
      if (e.status === 409 && e.body && e.body.doc) { state = e.body.doc; return Promise.reject(e); }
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
    var FIELDS = ['title', 'year', 'medium', 'size', 'edition', 'series', 'desc', 'img', 'nfs'];
    s.works.forEach(function (x) {
      var l = s.live.works[x.id];
      if (x.draft || !l) { if (!x.hidden) add++; return; }
      if (l.price !== x.price) price++;
      if (l.sold !== x.sold) sold++;
      if (!l.hidden && x.hidden) hid++;
      if (l.hidden && !x.hidden) shown++;
      if (FIELDS.some(function (k) { return String(l[k] || '') !== String(x[k] || ''); }) || JSON.stringify(l.views || []) !== JSON.stringify(x.views || [])) edits++;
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
    if (String(!!la.signup) + (la.signupLink || '') !== String(!!na.signup) + (na.signupLink || '')) out.push('mailing list updated');
    if (['statement', 'bio', 'availability', 'email', 'instagram', 'born', 'based', 'courtesy', 'cv'].some(function (k) { return String(la[k] || '') !== String(na[k] || ''); })) out.push('About edited');
    if (JSON.stringify(la.representation || []) !== JSON.stringify(na.representation)) out.push('galleries updated');
    if (JSON.stringify(la.installs || []) !== JSON.stringify(na.installs)) out.push('installation views updated');
    if (JSON.stringify(la.texts || []) !== JSON.stringify(na.texts)) out.push('texts updated');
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
      return redeemSignin().then(function () { return api('GET', '/api/studio'); }).then(function (d) {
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
    /* The artist's Studio language, kept in their studio so it follows them to every device. */
    setUiLang: function (l) { var s = ensure(); if (l !== 'en' && l !== 'es') return ok(); s.uiLang = l; return persist(); },
    /* Mailing list sign-ups. Saora keeps the list; the artist emails it from their own tool. */
    signups: function () {
      if (LIVE) return api('GET', '/api/signup').then(function (d) { return d.list || []; });
      return Promise.resolve(DEMO_SIGNUPS.slice());
    },
    signupsCsv: function () {
      if (LIVE) {
        return fetch('/api/signup?format=csv', { headers: { Authorization: 'Bearer ' + API_KEY }, cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw new Error('http-' + r.status); return r.text(); });
      }
      return this.signups().then(function (l) { return 'email,signed_up\n' + l.map(function (x) { return x.email + ',' + x.at.slice(0, 10); }).join('\n') + '\n'; });
    },
    removeSignup: function (email) {
      if (LIVE) return api('DELETE', '/api/signup?email=' + encodeURIComponent(email));
      DEMO_SIGNUPS = DEMO_SIGNUPS.filter(function (x) { return x.email !== email; });
      return Promise.resolve({ ok: true });
    },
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

    /* The CV: a PDF, uploaded as it is (no resizing). Locally it lives only for this visit. */
    uploadFile: function (file) {
      if (LIVE) return api('POST', '/api/photo', file, 'application/pdf');
      return new Promise(function (res) { setTimeout(function () { res({ url: URL.createObjectURL(file), demo: true }); }, 450); });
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
    signOut: function () { try { localStorage.removeItem(KEYSTORE); } catch (e) {} },
    /* Ask for an emailed sign-in link. Rejects with status 503 when email sign-in isn't switched on. */
    lastError: function () { var e = lastErr; lastErr = null; return e; },
    requestSignin: function (email) { return api('POST', '/api/signin', JSON.stringify({ email: email, lang: window.SaoraI18n ? SaoraI18n.lang : 'en' })); }
  };
})();
