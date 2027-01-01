/* Guides hub: search and the "Recently updated" label. Copy comes from the page, the index from
   guides/search-index.json; both are written by tools/build-guides.mjs. */
(function () {
  var form = document.getElementById('gh-search');
  if (!form) return;
  var input = form.querySelector('input'), box = document.getElementById('gh-results');
  var status = document.getElementById('gh-status'), list = box.querySelector('ul'), more = box.querySelector('.gh-more');
  var T = JSON.parse(form.dataset.text);
  var DATA = null, loading = null;
  var LIMIT = 8, timer = 0, hits = [];
  function fold(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  // The index (about 45 KB compressed) is fetched the first time the box is used
  function load() {
    if (!loading) loading = fetch(form.dataset.index).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (data) {
      DATA = data;
      DATA.items.forEach(function (d) { d.ft = ' ' + fold(d.t); d.fp = ' ' + fold(d.p || ''); d.fx = ' ' + fold(DATA.guides[d.g]) + ' ' + d.x; });
    }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function stem(w) { return w.length > 4 ? w.replace(/(es|s)$/, '') : w; }
  function has(hay, words) { return words.every(function (w) { return hay.indexOf(' ' + w) > -1; }); }
  function run(q) {
    var words = fold(q).split(' ').filter(function (w) { return w.length > 1 && DATA.stop.indexOf(w) < 0; });
    if (!words.length) return [];
    var opts = words.map(function (w) { var o = [[stem(w)]]; if (DATA.syn[w]) o.push(DATA.syn[w].split(' ').map(stem)); return o; });
    var out = [];
    DATA.items.forEach(function (d, n) {
      var score = 0;
      for (var i = 0; i < opts.length; i++) {
        var best = 0;
        opts[i].forEach(function (o) {
          var s = has(d.ft, o) ? 10 : has(d.fp, o) ? 5 : has(d.fx, o) ? 1 : 0;
          if (s > best) best = s;
        });
        if (!best) return;
        score += best;
      }
      // a section named exactly after the query, then main sections, come first
      if (d.ft.trim() === fold(q)) score += 20;
      if (!d.p) score += 1;
      out.push({ d: d, s: score, n: n });
    });
    return out.sort(function (a, b) { return b.s - a.s || a.n - b.n; });
  }
  function draw(all) {
    var shown = all ? hits : hits.slice(0, LIMIT);
    list.textContent = '';
    shown.forEach(function (h) {
      var li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('strong'), s = document.createElement('span');
      a.href = h.d.u; b.textContent = h.d.t; s.textContent = DATA.guides[h.d.g] + (h.d.p ? ' › ' + h.d.p : '');
      a.append(b, s); li.append(a); list.append(li);
    });
    more.hidden = shown.length === hits.length;
    more.textContent = T.all.replace('{n}', hits.length);
    var n = hits.length;
    status.textContent = (n === 1 ? T.one : T.many.replace('{n}', n)) + (more.hidden ? '' : ', ' + T.first.replace('{k}', LIMIT));
  }
  function search() {
    if (!DATA) {
      return load().then(search, function () { box.hidden = false; list.textContent = ''; more.hidden = true; status.textContent = T.fail; });
    }
    var q = input.value.trim();
    if (fold(q).length < 2) { box.hidden = true; list.textContent = ''; status.textContent = ''; return; }
    hits = run(q);
    box.hidden = false;
    if (hits.length) return draw(false);
    list.textContent = ''; more.hidden = true;
    status.textContent = T.none.replace('{q}', q) + ' ';
    var m = document.createElement('a'); m.href = 'mailto:contact@azaeliloki.com'; m.textContent = 'contact@azaeliloki.com';
    status.append(m, '.');
  }
  input.addEventListener('focus', function () { load().catch(function () {}); });
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 150); });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); search(); });
  more.addEventListener('click', function () { draw(true); var a = list.children[LIMIT]; if (a) a.firstChild.focus(); });
  form.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { input.value = b.dataset.q; search(); input.focus(); }); });

  // /guides/?q=canada opens with the results
  var asked = new URLSearchParams(location.search).get('q');
  if (asked) { input.value = asked; search(); }

  // "Recently updated" shows on the latest update only, and expires by itself after 30 days
  document.querySelectorAll('.gh-recent').forEach(function (el) {
    if (Date.now() - Date.parse(el.dataset.date) < 30 * 864e5) el.hidden = false;
  });
})();
