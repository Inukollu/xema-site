// The few behaviours every page shares: the menu on a narrow screen, the copy buttons, and the
// documentation menu folding away on a phone. No framework; the page works without this file.
(function () {
  var header = document.querySelector('header.top');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.links a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', function () {
      var text = document.querySelector(button.dataset.copy).textContent.trim();
      navigator.clipboard.writeText(text).then(function () {
        var was = button.textContent;
        button.textContent = 'Copied';
        setTimeout(function () { button.textContent = was; }, 1400);
      });
    });
  });

  // Search over the docs, from the index the build writes (docs/search.json): no service, nothing sent anywhere.
  var input = document.getElementById('q');
  var box = document.getElementById('results');
  if (input && box) {
    var pages = null, picked = -1;
    var load = function () {
      if (!pages) pages = fetch('search.json').then(function (r) { return r.json(); }).catch(function () { return []; });
      return pages;
    };
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var mark = function (s, words) {
      var out = esc(s);
      words.forEach(function (w) { out = out.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
      return out;
    };
    var snippet = function (text, word) {
      var at = text.toLowerCase().indexOf(word);
      if (at < 0) return text.slice(0, 140);
      var from = Math.max(0, at - 50);
      return (from ? '…' : '') + text.slice(from, from + 150) + '…';
    };
    var show = function () {
      var words = input.value.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 1; });
      if (!words.length) { box.hidden = true; return; }
      load().then(function (all) {
        var hits = all.map(function (p) {
          var t = p.t.toLowerCase(), d = (p.d || '').toLowerCase(), x = p.x.toLowerCase(), score = 0;
          for (var i = 0; i < words.length; i++) {
            var w = words[i], s = 0;
            if (t.indexOf(w) >= 0) s += 10;
            if (d.indexOf(w) >= 0) s += 4;
            if (x.indexOf(w) >= 0) s += 1 + Math.min(4, x.split(w).length - 2);
            if (!s) return null;
            score += s;
          }
          return { p: p, score: score };
        }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
        picked = -1;
        box.innerHTML = hits.length ? hits.map(function (h) {
          return '<a href="' + h.p.u + '"><b>' + mark(h.p.t, words) + '</b><span>' + mark(snippet(h.p.x, words[0]), words) + '</span></a>';
        }).join('') : '<div class="none">Nothing found for “' + esc(input.value) + '”.</div>';
        box.hidden = false;
      });
    };
    input.addEventListener('focus', load);
    input.addEventListener('input', show);
    input.addEventListener('keydown', function (e) {
      var links = box.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!links.length) return;
        e.preventDefault();
        picked = (picked + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach(function (a, i) { a.classList.toggle('on', i === picked); });
      } else if (e.key === 'Enter' && links.length) {
        location.href = links[Math.max(picked, 0)].getAttribute('href');
      } else if (e.key === 'Escape') {
        box.hidden = true; input.blur();
      }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.hidden = true; });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input && !/input|textarea/i.test(document.activeElement.tagName)) {
        e.preventDefault(); input.focus();
      }
    });
  }

  // "On this page": the heading being read is marked as the reader scrolls.
  var toc = document.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var byId = {};
    toc.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        toc.forEach(function (a) { a.classList.remove('on'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('on');
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) seen.observe(h); });
  }

  // Rendered open, so the menu is there without script; folded on a phone, where it would
  // otherwise stand between the reader and every page they open.
  var docnav = document.querySelector('details.docnav');
  if (docnav && window.matchMedia('(max-width: 899px)').matches) docnav.removeAttribute('open');
})();
