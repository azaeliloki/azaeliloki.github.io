/* Plan switches — Pricing Book v3.1 card system (30 Nov 2026).
   Loaded only on pages with plan cards. /pricing/ runs on script-lite.js and the other
   plan pages on script.js, so the switches live here once rather than in both.

   Every price is written in the HTML. This script only shows one and hides the others;
   it never writes a price. With JavaScript off, every variant stays visible, so every
   price can be read and indexed.

   Fail-safe: the inline line in <head> sets .plans-on, and the CSS hides the other
   variants only under .plans-on, so nothing jumps while this file loads. This file adds
   .plans-ready as its last statement. At window load, if .plans-ready is missing (file
   blocked, failed or threw), the inline line removes .plans-on and un-hides the tab
   panels: every price shows again.

   Two kinds of control:
   - Value switches: <div class="seg" role="radiogroup" data-seg-key="currency"> holding
     <button role="radio" aria-checked data-value="fcfa">. They set a value on their
     scope (the nearest [data-seg-scope], or the page). Any [data-when="currency:usd"]
     in that scope is shown when every key:value it names matches (nearest scope first).
     The default variant carries .is-on in the HTML, so nothing jumps while this loads.
   - Tabs: <div class="seg" role="tablist"> holding <button role="tab" aria-controls>.
     Panels ([role=tabpanel]) stay in the DOM; the inactive ones get [hidden].

   Keyboard (both kinds): arrow keys move and select, Home/End jump, Enter/Space select
   (native <button>). Only the selected button is in the tab order.

   The currency choice is kept in localStorage (azael_currency), default FCFA, and every
   currency switch on the page follows it. A card without a USD price has no
   [data-when="currency:…"] variant, so a USD choice leaves it unchanged. */
(function () {
  var KEY = 'azael_currency';
  var doc = document;
  var root = doc.body;
  if (!root || !doc.querySelector('.seg')) return;

  function readStored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function track(params) {
    try { if (typeof window.siteEvent === 'function') window.siteEvent('pricing_chooser_select', params); } catch (e) {}
  }

  function scopeOf(el) { return (el.parentElement && el.parentElement.closest('[data-seg-scope]')) || root; }
  function state(scope) { return scope._seg || (scope._seg = {}); }
  function valueFor(el, key) {
    var s = el.closest('[data-seg-scope]');
    while (s) {
      if (s._seg && Object.prototype.hasOwnProperty.call(s._seg, key)) return s._seg[key];
      s = s.parentElement ? s.parentElement.closest('[data-seg-scope]') : null;
    }
    return root._seg && Object.prototype.hasOwnProperty.call(root._seg, key) ? root._seg[key] : null;
  }
  function matches(el) {
    var conds = el.getAttribute('data-when').trim().split(/\s+/);
    for (var i = 0; i < conds.length; i++) {
      var kv = conds[i].split(':');
      var v = valueFor(el, kv[0]);
      if (v !== null && v !== kv[1]) return false;
    }
    return true;
  }
  function refresh(scope) {
    Array.prototype.forEach.call(scope.querySelectorAll('[data-when]'), function (el) {
      el.classList.toggle('is-on', matches(el));
    });
  }

  /* ---- value switches ---- */
  function radios(group) { return Array.prototype.slice.call(group.querySelectorAll('[role="radio"]')); }
  function setRadio(group, value, silent) {
    var found = false;
    radios(group).forEach(function (b) {
      var on = b.getAttribute('data-value') === value;
      if (on) found = true;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    if (!found) return false;
    state(scopeOf(group))[group.getAttribute('data-seg-key')] = value;
    if (!silent) refresh(scopeOf(group));
    return true;
  }
  function allCurrencyGroups() { return doc.querySelectorAll('.seg[role="radiogroup"][data-seg-key="currency"]'); }
  function choose(group, value) {
    var key = group.getAttribute('data-seg-key');
    if (key === 'currency') {
      store(value);
      Array.prototype.forEach.call(allCurrencyGroups(), function (g) { setRadio(g, value, true); });
      refresh(root);
    } else {
      setRadio(group, value);
    }
    track({ control: key, value: value, page: location.pathname });
  }

  /* ---- tabs ---- */
  function tabs(list) { return Array.prototype.slice.call(list.querySelectorAll('[role="tab"]')); }
  function selectTab(list, tab) {
    tabs(list).forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute('aria-controls'));
      if (panel) { panel.hidden = !on; panel.classList.toggle('is-on', on); }
    });
  }

  /* ---- keyboard, shared ---- */
  function onKey(e, items, current, pick) {
    var i = items.indexOf(current);
    var next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = items[(i + 1) % items.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = items[(i - 1 + items.length) % items.length];
    else if (e.key === 'Home') next = items[0];
    else if (e.key === 'End') next = items[items.length - 1];
    if (!next) return;
    e.preventDefault();
    pick(next);
    next.focus();
  }

  /* ---- init ---- */
  var stored = readStored();
  Array.prototype.forEach.call(doc.querySelectorAll('.seg[role="radiogroup"][data-seg-key]'), function (group) {
    var checked = group.querySelector('[role="radio"][aria-checked="true"]') || radios(group)[0];
    var value = checked.getAttribute('data-value');
    if (group.getAttribute('data-seg-key') === 'currency' && (stored === 'usd' || stored === 'fcfa')) value = stored;
    if (!setRadio(group, value, true)) setRadio(group, checked.getAttribute('data-value'), true);
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[role="radio"]');
      if (b && group.contains(b)) choose(group, b.getAttribute('data-value'));
    });
    group.addEventListener('keydown', function (e) {
      var b = e.target.closest('[role="radio"]');
      if (!b) return;
      onKey(e, radios(group), b, function (n) { choose(group, n.getAttribute('data-value')); });
    });
  });
  refresh(root);

  Array.prototype.forEach.call(doc.querySelectorAll('.seg[role="tablist"]'), function (list) {
    var current = list.querySelector('[role="tab"][aria-selected="true"]') || tabs(list)[0];
    selectTab(list, current);
    list.addEventListener('click', function (e) {
      var t = e.target.closest('[role="tab"]');
      if (!t || !list.contains(t)) return;
      selectTab(list, t);
      track({ control: list.getAttribute('data-seg-key') || 'tab', value: t.getAttribute('data-value') || t.id, page: location.pathname });
    });
    list.addEventListener('keydown', function (e) {
      var t = e.target.closest('[role="tab"]');
      if (!t) return;
      onKey(e, tabs(list), t, function (n) { selectTab(list, n); });
    });
  });

  /* A link to something inside a hidden tab panel ("Three ways to buy", or a link from
     another page) opens that tab first, then lets the browser scroll to it. */
  function reveal(id) {
    var target = id && doc.getElementById(id);
    if (!target) return false;
    var opened = false;
    var panel = target.closest('[role="tabpanel"]');
    while (panel) {
      if (panel.hidden) {
        var tab = doc.querySelector('[role="tab"][aria-controls="' + panel.id + '"]');
        if (tab) { selectTab(tab.closest('[role="tablist"]'), tab); opened = true; }
      }
      panel = panel.parentElement ? panel.parentElement.closest('[role="tabpanel"]') : null;
    }
    return opened;
  }
  function hashId() { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; } }
  if (reveal(hashId())) {
    var t0 = doc.getElementById(hashId());
    if (t0) t0.scrollIntoView();
  }
  window.addEventListener('hashchange', function () { reveal(hashId()); });
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) reveal(a.getAttribute('href').slice(1));
  });

  /* Last line on purpose: the page keeps its plans hidden only if this ran to the end. */
  doc.documentElement.classList.add('plans-ready');
})();
