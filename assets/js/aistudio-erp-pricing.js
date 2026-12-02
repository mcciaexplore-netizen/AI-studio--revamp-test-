/* ERPOne / App Hub pricing section: two-tier plan cards + team-size toggle + tinted header band.
   AistudioErpPricing.mount(rootElement, config)  (needs aistudio-summary.js for the two total boxes)
   All copy, prices and links come from the page's PRICING_CONFIG; this file contains no copy. */
(function () {
  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var CHECK = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 6.8"/></svg>';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function list(items) {
    return '<ul class="aistudio-ep-list">' + items.map(function (f) {
      return '<li><span class="aistudio-ep-tick">' + CHECK + '</span><span>' + esc(f) + '</span></li>';
    }).join('') + '</ul>';
  }
  function tpl(t, size) { return String(t).replace(/\{N\}/g, size); }

  function mount(root, C) {
    var sizes = C.toggle.sizes;
    var cur = C.toggle.defaultSize;
    var D = C.sizes;

    var m = C.member, o = C.other;

    var toggle = '<div class="aistudio-ep-toggle-wrap"><p class="aistudio-ep-toggle-label" id="aistudio-ep-tl">' + esc(C.toggle.label) + '</p>' +
      '<div class="aistudio-ep-toggle" role="radiogroup" aria-labelledby="aistudio-ep-tl">' +
      sizes.map(function (n) {
        return '<button type="button" role="radio" class="aistudio-ep-opt" data-size="' + n + '" aria-checked="' + (n === cur) + '" tabindex="' + (n === cur ? 0 : -1) + '">' + esc(tpl(C.toggle.optionTemplate, n)) + '</button>';
      }).join('') + '</div></div>';

    var memberCard =
      '<article class="aistudio-ep-card is-member" aria-labelledby="aistudio-ep-n0">' +
      '<div class="aistudio-ep-panel">' +
      '<div class="aistudio-ep-head"><h3 id="aistudio-ep-n0" class="aistudio-ep-name">' + esc(m.name) + '</h3><span class="aistudio-ep-badge">' + esc(m.badge) + '</span></div>' +
      '<p class="aistudio-ep-price">' + esc(m.price) + '</p>' +
      '<p class="aistudio-ep-unit">' + esc(m.unit) + '</p>' +
      '<p class="aistudio-ep-desc">' + esc(m.desc) + '</p>' +
      '<a class="aistudio-ep-btn" href="' + esc(m.button.href) + '">' + esc(m.button.label) + ' <span aria-hidden="true">&rarr;</span></a>' +
      '</div>' +
      '<div class="aistudio-ep-feat">' +
      '<p class="aistudio-ep-label">' + esc(m.featuresLabel) + '</p><p class="aistudio-ep-lead">' + esc(m.lead) + '</p>' + list(m.features) +
      '</div></article>';

    var otherCard =
      '<article class="aistudio-ep-card" aria-labelledby="aistudio-ep-n1">' +
      '<div class="aistudio-ep-panel">' +
      '<div class="aistudio-ep-head"><h3 id="aistudio-ep-n1" class="aistudio-ep-name">' + esc(o.name) + '</h3></div>' +
      '<div class="aistudio-ep-live" aria-live="polite" aria-atomic="true">' +
      '<p class="aistudio-ep-price is-navy"><small>' + esc(o.from) + '</small> <span class="aistudio-ep-swap" data-role="price"></span></p>' +
      '<p class="aistudio-ep-unit"><span class="aistudio-ep-swap" data-role="unit"></span></p></div>' +
      '<p class="aistudio-ep-desc">' + esc(o.desc) + '</p>' +
      '<p class="aistudio-ep-pill">' + esc(o.pill) + '</p>' +
      '</div>' +
      '<div class="aistudio-ep-feat">' +
      '<p class="aistudio-ep-label">' + esc(o.featuresLabel) + '</p><p class="aistudio-ep-lead">' + esc(o.lead) + '</p>' + list(o.features) +
      '</div></article>';

    root.innerHTML =
      '<div class="aistudio-ep">' +
      '<div class="aistudio-ep-top">' +
      '<div class="aistudio-ep-wrap">' +
      (C.backLink ? '<a class="aistudio-ep-back" href="' + esc(C.backLink.href) + '" aria-label="' + esc(C.backLink.label) + '" title="' + esc(C.backLink.label) + '"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 10H4M9 5l-5 5 5 5"/></svg></a>' : '') +
      '<header class="aistudio-ep-header"><span class="aistudio-ep-eyebrow">' + esc(C.header.eyebrow) + '</span>' +
      '<h1 id="aistudio-pricing-heading" class="aistudio-ep-title">' + esc(C.header.heading) + '</h1>' +
      '<p class="aistudio-ep-sub">' + esc(C.header.subtext) + '</p>' + toggle + '</header>' +
      '<div class="aistudio-ep-cards">' + memberCard + otherCard + '</div>' +
      '</div></div>' +
      '<div class="aistudio-ep-wrap aistudio-ep-below"><div class="aistudio-ep-sums"></div>' +
      '<p class="aistudio-price-footnote">' + esc(C.footnote.replace('{lastChecked}', C.lastChecked)) + '</p></div></div>';

    var top = root.querySelector('.aistudio-ep-top');
    var sums = root.querySelector('.aistudio-ep-sums');
    var swaps = root.querySelectorAll('.aistudio-ep-swap');

    // the tinted band ends at the vertical middle of the price panels
    function band() {
      var p = root.querySelector('.aistudio-ep-panel');
      if (!p) return;
      var h = p.getBoundingClientRect().top - top.getBoundingClientRect().top + p.offsetHeight / 2;
      top.style.setProperty('--band-h', Math.round(h) + 'px');
    }

    function leftBox(n) {
      var s = D[n].summary, L = C.summary.left;
      return { title: L.title, subtitle: tpl(L.subtitle, n), rows: s.rows, totalLabel: L.totalLabel, total: s.total, extra: s.extra };
    }
    function texts(n) { return { price: D[n].total, unit: tpl(C.other.unit, n) }; }

    function paint(n, fade) {
      var t = texts(n);
      function apply() {
        swaps.forEach(function (el) { el.textContent = t[el.getAttribute('data-role')]; el.classList.remove('is-out'); });
      }
      if (fade && !reduce) {
        swaps.forEach(function (el) { el.classList.add('is-out'); });
        setTimeout(apply, 125);
      } else { apply(); }
      sums.innerHTML = AistudioSummary.render([leftBox(n), C.summary.right]);
    }

    function select(n, focus) {
      cur = n;
      root.querySelectorAll('.aistudio-ep-opt').forEach(function (b) {
        var on = Number(b.getAttribute('data-size')) === n;
        b.setAttribute('aria-checked', on);
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      paint(n, true);
    }

    var group = root.querySelector('.aistudio-ep-toggle');
    group.addEventListener('click', function (e) {
      var b = e.target.closest('.aistudio-ep-opt');
      if (b) select(Number(b.getAttribute('data-size')), false);
    });
    group.addEventListener('keydown', function (e) {
      var i = sizes.indexOf(cur), k = e.key, ni = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') ni = (i + 1) % sizes.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') ni = (i - 1 + sizes.length) % sizes.length;
      else if (k === 'Home') ni = 0;
      else if (k === 'End') ni = sizes.length - 1;
      if (ni !== null) { e.preventDefault(); select(sizes[ni], true); }
    });

    paint(cur, false);
    band();
    window.addEventListener('resize', band);
    window.addEventListener('load', band);
    if (window.ResizeObserver) new ResizeObserver(band).observe(root.querySelector('.aistudio-ep-cards'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(band);
  }

  window.AistudioErpPricing = { mount: mount };
})();
