/* MCCIA AI Studio interactions. Classic script: safe to open from file://. */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initPreviewNav();
    initHeroGrid();
    initMetricsStrip();
    initCounters();
    initAccordion();
    initScrollReveal();
    initPageControls();
    initAboutTimeline();
    initCopyEmail();
    initMergedProcessOfferings();
    initOfferings();
    initStories();
    initProgramTimeline();
    initProgramSlider();
    initContactWidget();
    initTouchNav();
    initProcessArrows();
  });

  function initPreviewNav() {
    var button = document.getElementById('aistudio-preview-nav-toggle');
    var nav = document.getElementById('aistudio-preview-nav');
    if (!button || !nav) return;
    button.addEventListener('click', function () {
      var open = nav.classList.toggle('aistudio-preview-nav-open');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }


  // Touch / keyboard / TV-remote navigation: tap opens a dropdown, Esc and outside taps close it,
  // and choosing a link closes the mobile menu.
  function initTouchNav() {
    var nav = document.getElementById('aistudio-preview-nav');
    var toggle = document.getElementById('aistudio-preview-nav-toggle');
    if (!nav) return;
    var dropdowns = nav.querySelectorAll('.aistudio-preview-dropdown');
    function closeDropdowns(except) {
      Array.prototype.forEach.call(dropdowns, function (d) {
        if (d === except) return;
        d.classList.remove('is-open');
        var b = d.querySelector('.aistudio-preview-dropdown-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
    function closeMenu() {
      if (nav.classList.contains('aistudio-preview-nav-open')) {
        nav.classList.remove('aistudio-preview-nav-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
    }
    Array.prototype.forEach.call(dropdowns, function (d) {
      var b = d.querySelector('.aistudio-preview-dropdown-btn');
      if (!b) return;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !d.classList.contains('is-open');
        closeDropdowns(d);
        d.classList.toggle('is-open', open);
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { closeDropdowns(); closeMenu(); }
    });
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !(toggle && toggle.contains(e.target))) closeDropdowns();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var hadOpen = nav.querySelector('.is-open') || nav.classList.contains('aistudio-preview-nav-open');
      closeDropdowns(); closeMenu();
      if (hadOpen && toggle) toggle.focus();
    });
  }


  // Subtle step-to-step chevrons: measures the real gap between cards (it is flexible) and flags each card
  // that has a following step either beside it ("across") or below it ("down").
  function initProcessArrows() {
    var cards = document.querySelectorAll('#sec-process .aistudio-process-card');
    if (cards.length < 2) return;
    function update() {
      Array.prototype.forEach.call(cards, function (card, i) {
        var next = cards[i + 1];
        if (!next) { card.removeAttribute('data-step-arrow'); return; }
        var a = card.getBoundingClientRect(), b = next.getBoundingClientRect();
        var sameRow = Math.abs(a.top - b.top) < 8;
        var gap = sameRow ? b.left - a.right : b.top - a.bottom;
        if (gap < 16) { card.removeAttribute('data-step-arrow'); return; }
        card.setAttribute('data-step-arrow', sameRow ? 'across' : 'down');
        card.style.setProperty('--step-gap', Math.round(gap) + 'px');
      });
    }
    update();
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('load', update);
    if (window.ResizeObserver) new ResizeObserver(update).observe(cards[0].parentElement);
  }

  function initHeroGrid() {
    var hero = document.getElementById('sec-hero');
    var cells = hero && hero.querySelectorAll('.aistudio-hero-grid-cell');
    if (!hero || !cells || !cells.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var columns = Math.max(4, Math.ceil(hero.clientWidth / 56));
    var rows = Math.max(4, Math.ceil(hero.clientHeight / 56));
    Array.prototype.forEach.call(cells, function (cell, index) {
      var column = (index * 5 + 2) % columns;
      var row = (index * 3 + 1) % rows;
      cell.style.transform = 'translate3d(' + (column * 56) + 'px,' + (row * 56) + 'px,0)';
      cell.style.animationDelay = (index * -1.8) + 's';
    });
    if (reduced) {
      hero.classList.add('aistudio-hero-grid-static');
      return;
    }
    var timer = window.setInterval(function () {
      var cell = cells[Math.floor(Math.random() * cells.length)];
      cell.classList.remove('aistudio-hero-grid-cell-pulse');
      window.requestAnimationFrame(function () {
        cell.classList.add('aistudio-hero-grid-cell-pulse');
      });
    }, 4200);
  }

  // decimals follow the FINAL target (not the in-flight value) so the text width never flips between "12.3" and "12"
  function formatNumber(value, decimals) {
    if (decimals) return value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return Math.round(value).toLocaleString('en-IN');
  }

  function initCounters() {
    var nodes = document.querySelectorAll('[data-target]');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nodes.forEach(function (node) {
      if (node.closest && node.closest('.aistudio-insight-value') && !node.classList.contains('aistudio-koi-value')) return;
      var target = parseFloat(node.getAttribute('data-target'));
      var suffix = node.getAttribute('data-suffix') || '';
      if (isNaN(target)) return;
      if (reduced || !('IntersectionObserver' in window)) {
        node.textContent = formatNumber(target, target % 1 !== 0 ? 1 : 0) + suffix;
        return;
      }
      var observer = new IntersectionObserver(function (entries, obs) {
        if (!entries[0].isIntersecting) return;
        animateCounter(node, target, suffix);
        obs.disconnect();
      }, { threshold: .15 });
      observer.observe(node);
    });
  }

  function animateCounter(node, target, suffix) {
    var start = null;
    function tick(time) {
      if (!start) start = time;
      var progress = Math.min((time - start) / 1200, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = formatNumber(eased * target, target % 1 !== 0 ? 1 : 0) + suffix;
      if (progress < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  function openFaq(item) {
    var content = item.querySelector('.aistudio-faq-content');
    var trigger = item.querySelector('.aistudio-faq-trigger');
    if (!content || !trigger) return;
    item.classList.add('aistudio-faq-open');
    trigger.setAttribute('aria-expanded', 'true');
    content.style.maxHeight = content.scrollHeight + 'px';
  }

  function initAccordion() {
    var items = document.querySelectorAll('.aistudio-faq-item');
    items.forEach(function (item, index) {
      var trigger = item.querySelector('.aistudio-faq-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', function () {
        var wasOpen = item.classList.contains('aistudio-faq-open');
        items.forEach(function (other) {
          other.classList.remove('aistudio-faq-open');
          var otherTrigger = other.querySelector('.aistudio-faq-trigger');
          var otherContent = other.querySelector('.aistudio-faq-content');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherContent) otherContent.style.maxHeight = null;
        });
        if (!wasOpen) openFaq(item);
      });
      trigger.addEventListener('keydown', function (event) {
        var next = index;
        if (event.key === 'ArrowDown') next = (index + 1) % items.length;
        if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = items.length - 1;
        if (next !== index) {
          event.preventDefault();
          items[next].querySelector('.aistudio-faq-trigger').focus();
        }
      });
    });
    var hash = window.location.hash;
    if (/^#faq-[1-5]$/.test(hash)) {
      var item = document.querySelector(hash);
      if (item) {
        openFaq(item);
        window.setTimeout(function () { item.scrollIntoView(); }, 40);
      }
    }
  }

  function initScrollReveal() {
    var nodes = document.querySelectorAll('.aistudio-reveal');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach(function (node) { node.classList.add('aistudio-revealed'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('aistudio-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -30px' });
    nodes.forEach(function (node, index) {
      node.style.transitionDelay = (index % 4) * 70 + 'ms';
      observer.observe(node);
    });
  }

  function initPageControls() {
    var progress = document.getElementById('aistudio-scroll-progress');
    var top = document.getElementById('aistudio-back-to-top');
    var sections = document.querySelectorAll('#ai-studio section[id]');
    var dots = document.querySelectorAll('.aistudio-nav-dot');
    function update() {
      var scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (scrollHeight > 0 ? window.scrollY / scrollHeight * 100 : 0) + '%';
      if (top) top.classList.toggle('aistudio-back-to-top-visible', window.scrollY > 500);
      var active = sections.length ? sections[0].id : '';
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      sections.forEach(function (section) {
        var rect = section.getBoundingClientRect();
        if (rect.height < 2) return; // hidden sections (e.g. the offerings tab holder) must not be selected
        if (rect.top <= 180) active = section.id;
      });
      if (atBottom && sections.length) active = sections[sections.length - 1].id;
      dots.forEach(function (dot) { dot.classList.toggle('aistudio-nav-dot-active', dot.getAttribute('data-section') === active); });
    }

    var navRaf = 0;
    window.addEventListener('scroll', function () {
      if (navRaf) return;
      navRaf = window.requestAnimationFrame(function () { navRaf = 0; update(); });
    }, { passive: true });
    update();
    if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  function initAboutTimeline() {
    var section = document.getElementById('sec-about');
    var stack = document.getElementById('aistudio-timeline-stack');
    var fill = document.getElementById('aistudio-timeline-line-fill');
    if (!section || !stack || !fill) return;
    var items = Array.prototype.slice.call(stack.querySelectorAll('.aistudio-timeline-item'));
    var ticking = false;
    function update() {
      var track = stack.querySelector('.aistudio-timeline-line-track');
      var trackRect = track ? track.getBoundingClientRect() : stack.getBoundingClientRect();
      var viewportStart = window.innerHeight * .42;
      var trackRange = Math.max(trackRect.height, 1);
      var progress = Math.max(0, Math.min(1, (viewportStart - trackRect.top) / trackRange));
      fill.style.transform = 'scaleY(' + progress + ')';
      stack.style.setProperty('--about-progress', progress);
      items.forEach(function (item, index) {
        item.classList.toggle('aistudio-timeline-active', progress >= index / items.length);
      });
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function initCopyEmail() {
      var button = document.getElementById('aistudio-copy-email-btn');
      var email = document.getElementById('aistudio-contact-email-link');
      var toast = document.getElementById('aistudio-toast');
      if (!button || !email) return;
      button.addEventListener('click', function () {
        var value = email.textContent.trim();
        var done = function () {
          if (toast) {
            toast.classList.add('aistudio-toast-visible');
            window.setTimeout(function () { toast.classList.remove('aistudio-toast-visible'); }, 1800);
          }
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(value).then(done).catch(function () { fallbackCopy(value, done); });
        } else {
          fallbackCopy(value, done);
        }
      });
  }

  function fallbackCopy(value, done) {
      var field = document.createElement('textarea');
      field.value = value;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { document.execCommand('copy'); } finally { document.body.removeChild(field); }
      done();
  }

  function initMetricsStrip() {
    var strip = document.getElementById('aistudio-metrics-strip');
    var source = document.querySelector('.aistudio-insights-grid');
    if (!strip || !source) return;
    var koi = Array.prototype.slice.call(source.querySelectorAll('.aistudio-insight-card'));
    var counters = Array.prototype.slice.call(strip.querySelectorAll('.aistudio-hero-stat-card'));
    if (koi.length !== 4 || counters.length !== 4) return;
    koi.forEach(function (card, index) {
      card.classList.add('aistudio-koi-tile');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'group');
      var value = card.querySelector('.aistudio-insight-value');
      if (value) value.classList.add('aistudio-koi-value');
      var description = card.querySelector('.aistudio-insight-desc');
      if (description) {
        var id = 'aistudio-koi-desc-' + index;
        description.id = id;
        card.setAttribute('aria-describedby', id);
      }
      card.addEventListener('click', function () { card.classList.toggle('aistudio-koi-open'); });
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          card.classList.toggle('aistudio-koi-open');
        }
      });
    });
    for (var index = 0; index < 4; index += 1) {
      strip.appendChild(koi[index]);
      strip.appendChild(counters[index]);
    }
    source.classList.add('aistudio-insights-grid-moved');
  }

  function initMergedProcessOfferings() {
    var target = document.getElementById('aistudio-process-offerings');
    var section = document.getElementById('sec-offerings');
    if (!target || !section) return;
    var header = section.querySelector('.aistudio-section-header');
    var grid = section.querySelector('.aistudio-offerings-grid');
    var processGrid = document.getElementById('aistudio-process-grid');
    if (!header || !grid || !processGrid) return;
    var processCards = Array.prototype.slice.call(processGrid.querySelectorAll('.aistudio-process-card'));
    var offeringCards = Array.prototype.slice.call(grid.querySelectorAll('.aistudio-offering-card'));
    var processRow = document.createElement('div');
    processRow.className = 'aistudio-process-row';
    processCards.forEach(function (card) { processRow.appendChild(card); });
    var offeringRow = document.createElement('div');
    offeringRow.className = 'aistudio-offerings-row';
    offeringCards.forEach(function (card) { offeringRow.appendChild(card); });
    target.appendChild(processRow);
    target.appendChild(header);
    target.appendChild(offeringRow);
    processGrid.hidden = true;
    section.hidden = true;
    target.classList.add('aistudio-process-offerings-ready');
  }

  function initOfferings() {
    var grid = document.querySelector('.aistudio-offerings-grid');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.aistudio-offering-card'));
    if (grid.closest('.aistudio-process-offerings')) {
      cards.forEach(function (card) {
        card.style.display = 'block';
        card.classList.add('aistudio-offering-active');
      });
      return;
    }
    var tabs = document.createElement('div');
    tabs.className = 'aistudio-offerings-tabs';
    tabs.setAttribute('role', 'tablist');
    cards.forEach(function (card, index) {
      var title = card.querySelector('.aistudio-offering-title');
      var tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'aistudio-offering-tab';
      tab.textContent = title ? title.textContent : '';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      tab.setAttribute('tabindex', index === 0 ? '0' : '-1');
      tab.addEventListener('click', function () { selectOffering(index); });
      tab.addEventListener('keydown', function (event) {
        var next = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % cards.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + cards.length) % cards.length;
        if (next !== index) {
          event.preventDefault();
          selectOffering(next);
          tabs.children[next].focus();
        }
      });
      tabs.appendChild(tab);
    });
    grid.insertBefore(tabs, grid.firstChild);
    function selectOffering(index) {
      cards.forEach(function (card, cardIndex) {
        card.style.display = cardIndex === index ? 'block' : 'none';
        card.classList.toggle('aistudio-offering-active', cardIndex === index);
      });
      Array.prototype.forEach.call(tabs.children, function (tab, tabIndex) {
        tab.setAttribute('aria-selected', tabIndex === index ? 'true' : 'false');
        tab.setAttribute('tabindex', tabIndex === index ? '0' : '-1');
      });
    }
    selectOffering(0);
  }

  // Monthly Programs: cards drift sideways like the hero stats strip. Scrolling down pushes them left
  // (they leave on the left and enter from the right), scrolling up reverses them. Paused on hover/focus.
  function initProgramSlider() {
    var grid = document.querySelector('#sec-programs .pc-grid');
    if (!grid) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return; // CSS shows a plain swipeable row instead
    var viewport = document.createElement('div');
    viewport.className = 'pc-viewport';
    grid.parentNode.insertBefore(viewport, grid);
    viewport.appendChild(grid);
    var originals = Array.prototype.slice.call(grid.children);
    var setW = 0, x = 0, boost = 0, last = 0, lastY = window.scrollY, running = false, paused = false, raf = 0;

    function build() {
      Array.prototype.slice.call(grid.querySelectorAll('[data-pc-clone]')).forEach(function (c) { c.remove(); });
      var first = originals[0];
      var gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
      var one = 0;
      originals.forEach(function (c) { one += c.getBoundingClientRect().width + gap; });
      setW = one;
      var sets = Math.max(2, Math.ceil(viewport.clientWidth / setW) + 1);
      for (var i = 0; i < sets; i++) {
        originals.forEach(function (c) {
          var k = c.cloneNode(true);
          k.setAttribute('data-pc-clone', '');
          k.setAttribute('aria-hidden', 'true');
          Array.prototype.forEach.call(k.querySelectorAll('a,button'), function (el) { el.tabIndex = -1; });
          grid.appendChild(k);
        });
      }
      x = ((x % setW) + setW) % setW * -1;
    }
    function frame(now) {
      raf = 0;
      if (!running) return;
      var dt = Math.min(64, now - (last || now)) / 1000;
      last = now;
      var y = window.scrollY, dy = y - lastY; lastY = y;
      // scroll speed becomes a sideways push; it eases back to the gentle drift when scrolling stops
      var target = Math.max(-900, Math.min(900, -dy * 55 / Math.max(dt, .008) / 60));
      boost += (target - boost) * Math.min(1, dt * 7);
      var base = paused ? 0 : -38;
      x += (base + boost) * dt;
      if (x <= -setW) x += setW;
      if (x > 0) x -= setW;
      grid.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; last = 0; lastY = window.scrollY; raf = requestAnimationFrame(frame); } }
    function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    document.documentElement.classList.add('pc-slider-on');
    build();
    window.addEventListener('resize', function () { build(); }, { passive: true });
    window.addEventListener('load', build);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) start(); else stop(); }, { rootMargin: '120px' }).observe(viewport);
    } else { start(); }
    viewport.addEventListener('mouseenter', function () { paused = true; });
    viewport.addEventListener('mouseleave', function () { paused = false; });
    viewport.addEventListener('focusin', function () { paused = true; });
    viewport.addEventListener('focusout', function () { paused = false; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (viewport.getBoundingClientRect().bottom > 0) start(); });
  }

  function initProgramTimeline() {
    var section = document.getElementById('sec-programs');
    var stage = section && section.querySelector('.mp-stage');
    var display = stage && stage.querySelector('.mp-display');
    var screens = stage && stage.querySelectorAll('.mp-screen');
    var fill = stage && stage.querySelector('.mp-line-fill');
    var nodeTwo = stage && stage.querySelector('.mp-node-two');
    if (!section || !stage || !display || !screens || screens.length < 4) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobile = function () { return window.matchMedia && window.matchMedia('(max-width: 767px)').matches; };
    var header = document.querySelector('.aistudio-preview-header');
    var targetProgress = 0;
    var renderedProgress = 0;
    function setHeaderHeight() {
      var height = header ? header.getBoundingClientRect().height : 78;
      stage.style.setProperty('--mp-header-height', Math.round(height) + 'px');
      var head = stage.querySelector('.mp-head');
      if (head) {
        var headH = Math.round(head.getBoundingClientRect().height);
        section.style.setProperty('--mp-head-h', headH + 'px');
        stage.style.setProperty('--mp-head-h', headH + 'px');
        section.style.setProperty('--mp-header-height', Math.round(height) + 'px');
      }
    }
    function smoothstep(value, start, end) {
      var progress = Math.max(0, Math.min(1, (value - start) / (end - start)));
      return progress * progress * (3 - 2 * progress);
    }
    function setLayer(layer, opacity, y, scale, visible) {
      layer.style.opacity = String(opacity);
      layer.style.visibility = visible ? 'visible' : 'hidden';
      layer.style.pointerEvents = visible && opacity > 0 ? 'auto' : 'none';
      layer.style.transform = 'translateY(' + y + 'px) scale(' + scale + ')';
    }
    function updateLayers(progress) {
      var aiImage = screens[0];
      var aiCard = screens[1];
      var techImage = screens[2];
      var techCard = screens[3];
      // longer, overlapping cross-fade with small movement, so the section reads as one calm transition
      var aiImageIn = smoothstep(progress, 0, .08);
      var aiCardIn = 1;
      var aiOut = smoothstep(progress, .26, .58);
      var techImageIn = smoothstep(progress, .42, .74);
      var techCardIn = techImageIn;
      setLayer(aiImage, 1 - aiOut, -14 * aiOut, .985 + (.015 * aiImageIn) - (.01 * aiOut), true);
      setLayer(aiCard, aiCardIn * (1 - aiOut), -14 * aiOut, .985 - (.01 * aiOut), aiCardIn > 0 || aiOut < 1);
      setLayer(techImage, techImageIn, 14 * (1 - techImageIn), .975 + (.025 * techImageIn), techImageIn > 0);
      setLayer(techCard, techCardIn, 14 * (1 - techCardIn), .975 + (.025 * techCardIn), techCardIn > 0);
      aiCard.classList.toggle('mp-card-revealed', aiCardIn > .01 && aiOut < 1);
      techCard.classList.toggle('mp-card-revealed', techCardIn > .01);
    }
    var stageHeight = 0, sectionHeight = 0;
    function measure() {
      setHeaderHeight();
      stageHeight = stage.getBoundingClientRect().height;
      sectionHeight = section.offsetHeight;
    }
    var raf = 0;
    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(function () { raf = 0; update(); });
    }
    function update() {
      if (reduced) return;
      // reads first, writes after: no forced layout inside the scroll frame
      var sectionTop = section.getBoundingClientRect().top + window.scrollY;
      var travel = mobile()
        ? Math.max(sectionHeight - window.innerHeight, 1)
        : Math.max(sectionHeight - stageHeight, 1);
      targetProgress = Math.max(0, Math.min(1, (window.scrollY - sectionTop) / travel));
      var now = window.performance.now();
      var dt = Math.min(64, now - (update.last || now - 16.7));
      update.last = now;
      renderedProgress += (targetProgress - renderedProgress) * (1 - Math.pow(1 - .16, dt / 16.7));
      if (Math.abs(targetProgress - renderedProgress) < .0005) renderedProgress = targetProgress;
      var progress = renderedProgress;
      if (fill) fill.style.transform = 'scaleY(' + Math.max(0, Math.min(1, (progress - .26) / .3)) + ')';
      if (nodeTwo) nodeTwo.classList.toggle('mp-node-active', progress >= .56);
      if (mobile()) return;
      updateLayers(progress);
      if (Math.abs(targetProgress - renderedProgress) >= .0005) schedule();
    }
    if (reduced) {
      section.classList.add('mp-reduced');
      if (fill) fill.style.transform = 'scaleY(1)';
      if (nodeTwo) nodeTwo.classList.add('mp-node-active');
      return;
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', function () { measure(); schedule(); }, { passive: true });
    window.addEventListener('load', function () { measure(); schedule(); });
    measure();
    update();
  }

  function initStories() {
    var track = document.getElementById('aistudio-stories-grid');
    if (!track) return;
    var filter = document.querySelectorAll('.aistudio-filter-btn');
    track.querySelectorAll('.aistudio-story-card').forEach(function (card) {
      var quote = card.querySelector('.aistudio-story-quote');
      var tools = card.querySelector('.aistudio-story-tools');
      if (!quote || !tools || card.querySelector('.aistudio-story-result')) return;
      var result = quote.textContent.match(/INR\s[\d,-]+|[\d]+%\s+to\s+[\d]+%|[\d]+\s+minutes/);
      if (!result) return;
      var resultChip = document.createElement('span');
      resultChip.className = 'aistudio-story-result';
      resultChip.textContent = result[0];
      tools.appendChild(resultChip);
    });
    filter.forEach(function (button) {
      button.addEventListener('click', function () {
        var selected = button.getAttribute('data-filter');
        filter.forEach(function (item) { item.classList.toggle('aistudio-filter-active', item === button); item.setAttribute('aria-pressed', item === button ? 'true' : 'false'); });
        track.querySelectorAll('.aistudio-story-card').forEach(function (card) {
          card.hidden = selected !== 'all' && card.getAttribute('data-city') !== selected;
          });
      });
    });
    var controls = document.createElement('div');
    controls.className = 'aistudio-story-controls';
    controls.innerHTML = '<button type="button" aria-label="Previous story">←</button><button type="button" aria-label="Next story">→</button>';
    track.parentNode.insertBefore(controls, track);
    function getScrollStep() { var card = track.querySelector('.aistudio-story-card:not([hidden])'); return card ? card.offsetWidth + 20 : 410; }
    controls.children[0].addEventListener('click', function () { track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' }); });
    controls.children[1].addEventListener('click', function () { track.scrollBy({ left: getScrollStep(), behavior: 'smooth' }); });
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var timer = window.setInterval(function () {
        if (document.hidden || track.matches(':hover') || track.contains(document.activeElement)) return;
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) track.scrollTo({ left: 0, behavior: 'smooth' });
        else track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
      }, 5000);
      track.addEventListener('mouseenter', function () { window.clearInterval(timer); });
      track.addEventListener('mouseleave', function () {
        timer = window.setInterval(function () {
          if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) track.scrollTo({ left: 0, behavior: 'smooth' });
          else track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
        }, 5000);
      });
    }
  }

  function initContactWidget() {
    var widget = document.getElementById('aistudio-contact-widget');
    var launcher = document.getElementById('aistudio-contact-launcher');
    var panel = document.getElementById('aistudio-contact-panel');
    var close = document.getElementById('aistudio-contact-close');
    var form = document.getElementById('aistudio-contact-form');
    if (!widget || !launcher || !panel || !close || !form) return;
    function setOpen(open) {
      panel.classList.toggle('aistudio-contact-panel-open', open);
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      launcher.setAttribute('aria-expanded', open ? 'true' : 'false');
      launcher.hidden = open;
      if (open) {
        var first = panel.querySelector('input');
        if (first) window.setTimeout(function () { first.focus(); }, 120);
      }
    }
    launcher.addEventListener('click', function () { setOpen(true); });
    close.addEventListener('click', function () { setOpen(false); launcher.focus(); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && panel.classList.contains('aistudio-contact-panel-open')) {
        setOpen(false);
        launcher.focus();
      }
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var submit = form.querySelector('button[type="submit"]');
      var status = document.createElement('p');
      status.className = 'aistudio-contact-status';
      status.setAttribute('role', 'status');
      form.parentNode.insertBefore(status, form);
      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Sending...';
      }
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.submittedAt = new Date().toISOString();
      fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      }).then(function (response) {
        if (!response.ok) throw new Error('The request could not be sent.');
        form.outerHTML = '<div class="aistudio-contact-success"><strong>Request sent</strong><p>Your consultation request has been submitted successfully.</p></div>';
      }).catch(function (error) {
        status.textContent = error.message || 'We could not send the request. Please try again.';
        if (submit) {
          submit.disabled = false;
          submit.textContent = 'Send';
        }
      });
    });
  }
})();
