/* Shared pricing components (used by the App Hub and ERPOne pages).
   AistudioSummary.renderCards(cards) -> the three plan cards
   AistudioSummary.render([left, right]) -> the two total-cost boxes
   All copy comes from the page's own PRICING_CONFIG; this file contains no copy.

   card : { highlight?, badge?, name, price, unit, features[], exampleLabel, exampleValue, button? {label, href} }
   box  : { title, subtitle, rows: [{label, amount}], totalLabel, total, extra? }            */
(function () {
  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var TICK = '<svg class="aistudio-pp-tick" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>';

  // "from ₹1,250" -> small "from" + big price
  function price(text) {
    var m = String(text).match(/^(from)\s+(.*)$/i);
    return m ? '<small>' + esc(m[1]) + '</small> ' + esc(m[2]) : esc(text);
  }
  // "₹19,96,500 per year" -> bold figure + small trailing words
  function amount(text) {
    var m = String(text).match(/^(\S+)(\s+.*)?$/);
    var num = m ? m[1] : text;
    var rest = m && m[2] ? m[2].trim() : '';
    return '<span class="aistudio-pp-amount"><strong>' + esc(num) + '</strong>' + (rest ? ' <small>' + esc(rest) + '</small>' : '') + '</span>';
  }

  function card(c, i) {
    var h = '<article class="aistudio-pp-card' + (c.highlight ? ' is-member' : '') + '" aria-labelledby="aistudio-pp-name-' + i + '">';
    h += '<div class="aistudio-pp-head"><h3 id="aistudio-pp-name-' + i + '" class="aistudio-pp-name">' + esc(c.name) + '</h3>' +
      (c.highlight ? '<span class="aistudio-pp-badge">' + esc(c.badge) + '</span>' : '') + '</div>';
    h += '<p class="aistudio-pp-price">' + price(c.price) + '</p>';
    h += '<p class="aistudio-pp-unit">' + esc(c.unit) + '</p>';
    h += c.button
      ? '<a class="aistudio-pp-btn" href="' + esc(c.button.href) + '">' + esc(c.button.label) + ' <span aria-hidden="true">&rarr;</span></a>'
      : '<span class="aistudio-pp-btn-space" aria-hidden="true"></span>';
    h += '<ul class="aistudio-pp-feats">' + c.features.map(function (f) { return '<li>' + TICK + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul>';
    h += '<p class="aistudio-pp-eg"><span>' + esc(c.exampleLabel) + '</span><strong>' + esc(c.exampleValue) + '</strong></p>';
    return h + '</article>';
  }

  function box(d, cls) {
    return '<article class="aistudio-pp-sum ' + cls + '">' +
      '<h3 class="aistudio-pp-sum-title">' + esc(d.title) + '</h3>' +
      '<p class="aistudio-pp-sum-sub">' + esc(d.subtitle) + '</p>' +
      '<ul class="aistudio-pp-sum-rows">' + d.rows.map(function (r) {
        return '<li><span>' + esc(r.label) + '</span>' + amount(r.amount) + '</li>';
      }).join('') + '</ul>' +
      '<p class="aistudio-pp-sum-total"><span>' + esc(d.totalLabel) + '</span><strong>' + esc(d.total) + '</strong></p>' +
      '<p class="aistudio-pp-sum-extra">' + (d.extra ? esc(d.extra) : '&nbsp;') + '</p></article>';
  }

  window.AistudioSummary = {
    renderCards: function (cards, bg) {
      var grid = '<div class="aistudio-pp-grid">' + cards.map(card).join('') + '</div>';
      if (!bg) return grid;
      // optional screenshot between the heading and the cards (config: backdrop)
      return '<div class="aistudio-pp-stage"><figure class="aistudio-pp-shot"><img src="' + esc(bg.src) + '" width="' + bg.width + '" height="' + bg.height + '" alt="' + esc(bg.alt || '') + '" decoding="async">' +
        (bg.caption ? '<figcaption>' + esc(bg.caption) + '</figcaption>' : '') + '</figure>' + grid + '</div>';
    },
    render: function (boxes) { return '<div class="aistudio-pp-sums">' + box(boxes[0], 'is-competitor') + box(boxes[1], 'is-member') + '</div>'; }
  };
})();
