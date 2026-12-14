/* ninajustin.com — design B, "The Studio" (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Active nav */
  var section = document.body.getAttribute('data-nav');
  if (section) document.querySelectorAll('[data-nav-link="' + section + '"]').forEach(function (a) { a.setAttribute('aria-current', 'page'); });

  /* Header hides on scroll down, returns on scroll up */
  var hd = document.querySelector('.hd'), lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    if (hd) hd.classList.toggle('is-hidden', y > 320 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  var toggle = document.querySelector('.hd__toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { toggle.click(); toggle.focus(); }
    });
  }

  /* Images fade in as they arrive */
  var fades = document.querySelectorAll('.fade');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, img = el.querySelector('img');
        var show = function () { el.classList.add('in'); };
        if (!img || img.complete) show(); else { img.addEventListener('load', show, { once: true }); img.addEventListener('error', show, { once: true }); }
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 25% 0px' });
    fades.forEach(function (el) { io.observe(el); });
  } else fades.forEach(function (el) { el.classList.add('in'); });

  /* Content rises into view (same reveal as design A). Tagged here so the
     page markup stays clean; the hero and anything already tagged are skipped. */
  var RV = 'main .tile, main h1, main h2, main h3, main p, main blockquote, main dl, main ol, main ul, main form, main .go, main .crumb, main .full, main .seq__full, main .seq__two > *, main .seq__off > *';
  var rvEls = [];
  document.querySelectorAll(RV).forEach(function (el) {
    if (el.closest('.hero, .rv, .cookie, [hidden]') || el.parentElement.closest('.tile, form, dl, ol, ul, blockquote')) return;
    if (el.classList.contains('fade')) return; // images already have their own entrance
    el.classList.add('rv'); rvEls.push(el);
  });
  // siblings revealed together cascade, 80ms apart (max 5 steps)
  rvEls.forEach(function (el) {
    var n = 0, p = el.previousElementSibling;
    while (p && n < 5) { if (p.classList.contains('rv')) n++; p = p.previousElementSibling; }
    if (n) el.style.setProperty('--rv-d', (n * 0.08) + 's');
  });
  if ('IntersectionObserver' in window && !reduced) {
    // Reveal slightly before an element enters, and never leave anything
    // above the viewport hidden (fast scrolls, anchor jumps, back button).
    var showAbove = function () {
      var h = window.innerHeight;
      rvEls.forEach(function (el) {
        if (!el.classList.contains('in') && el.getBoundingClientRect().top < h) { el.classList.add('in'); rio.unobserve(el); }
      });
    };
    var rio = new IntersectionObserver(function (entries) {
      if (entries.some(function (en) { return en.isIntersecting; })) showAbove();
    }, { rootMargin: '0px 0px 15% 0px' });
    rvEls.forEach(function (el) { rio.observe(el); });
    var st; window.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(showAbove, 120); }, { passive: true });
  } else rvEls.forEach(function (el) { el.classList.add('in'); });

  /* Home hero: featured work rotates, like Pentagram's front page */
  var hero = document.querySelector('.hero');
  if (hero) {
    var slides = hero.querySelectorAll('.hero__slide'), dots = hero.querySelectorAll('.hero__dots button');
    var count = hero.querySelector('.hero__count'), pause = hero.querySelector('.hero__pause');
    var i = 0, ms = 6500, timer = null, paused = reduced;
    hero.style.setProperty('--hero-ms', ms + 'ms');
    var show = function (n) {
      slides[i].classList.remove('is-on'); slides[i].setAttribute('aria-hidden', 'true'); slides[i].tabIndex = -1;
      dots[i].removeAttribute('aria-current');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-on'); slides[i].removeAttribute('aria-hidden'); slides[i].removeAttribute('tabindex');
      // restart the progress bar animation
      dots[i].setAttribute('aria-current', 'false'); void dots[i].offsetWidth; dots[i].setAttribute('aria-current', 'true');
      if (count) count.textContent = (i + 1) + ' / ' + slides.length;
    };
    var run = function () { clearInterval(timer); if (!paused) timer = setInterval(function () { show(i + 1); }, ms); };
    var setPaused = function (p) {
      paused = p; hero.classList.toggle('is-paused', p);
      if (pause) { pause.textContent = p ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', String(p)); }
      run();
    };
    slides.forEach(function (s, n) { if (n) { s.setAttribute('aria-hidden', 'true'); s.tabIndex = -1; } });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); run(); }); });
    if (pause) pause.addEventListener('click', function () { setPaused(!paused); });
    hero.addEventListener('focusin', function () { clearInterval(timer); });
    hero.addEventListener('focusout', run);
    setPaused(paused);
  }

  /* Page transition fallback (cross-document View Transitions handled in CSS) */
  if (!('CSSViewTransitionRule' in window) && !reduced) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a');
      if (!a || a.target === '_blank' || a.origin !== location.origin) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.pathname === location.pathname) return;
      e.preventDefault();
      doc.classList.add('leaving');
      setTimeout(function () { location.href = a.href; }, 220);
    });
    window.addEventListener('pageshow', function () { doc.classList.remove('leaving'); });
  }

  /* Cookie consent */
  var KEY = 'naj-consent', banner = document.querySelector('.cookie');
  function readConsent() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (err) { return null; } }
  function closeBanner() { if (banner) banner.classList.remove('open', 'prefs'); }
  function saveConsent(c) {
    c.date = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (err) {}
    closeBanner();
    document.dispatchEvent(new CustomEvent('naj:consent', { detail: c }));
  }
  function openBanner(withPrefs) {
    if (!banner) return;
    var c = readConsent() || {};
    banner.querySelector('[name="analytics"]').checked = !!c.analytics;
    banner.querySelector('[name="media"]').checked = !!c.media;
    banner.classList.toggle('prefs', !!withPrefs);
    banner.classList.add('open');
  }
  if (banner) {
    if (!readConsent()) setTimeout(function () { openBanner(false); }, 900);
    banner.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-cookie');
      if (act === 'accept') saveConsent({ necessary: true, analytics: true, media: true });
      if (act === 'reject') saveConsent({ necessary: true, analytics: false, media: false });
      if (act === 'prefs') banner.classList.toggle('prefs');
      if (act === 'save') saveConsent({ necessary: true, analytics: banner.querySelector('[name="analytics"]').checked, media: banner.querySelector('[name="media"]').checked });
    });
  }
  document.querySelectorAll('[data-cookie-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openBanner(true); }); });

  /* Click-to-load embeds */
  function loadEmbed(box) {
    var src = box.getAttribute('data-embed-src');
    if (!src) {
      var note = box.querySelector('.embed__note') || document.createElement('p');
      note.className = 'embed__note';
      note.textContent = box.getAttribute('data-embed-missing') || 'Embed link to be supplied by the client.';
      box.appendChild(note);
      return;
    }
    var f = document.createElement('iframe');
    f.src = src; f.title = box.getAttribute('data-embed-title') || 'Embedded media';
    f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen'; f.loading = 'lazy';
    box.innerHTML = ''; box.appendChild(f);
  }
  document.querySelectorAll('.embed').forEach(function (box) {
    var btn = box.querySelector('.embed__btn');
    if (btn) btn.addEventListener('click', function () { loadEmbed(box); });
    var c = readConsent();
    if (c && c.media && box.getAttribute('data-embed-src')) loadEmbed(box);
  });
  document.addEventListener('naj:consent', function (e) {
    if (!e.detail.media) return;
    document.querySelectorAll('.embed[data-embed-src]').forEach(function (box) { if (box.getAttribute('data-embed-src') && !box.querySelector('iframe')) loadEmbed(box); });
  });

  /* Ideas filters */
  var bar = document.querySelector('.filters');
  if (bar) {
    var items = document.querySelectorAll('[data-type]');
    var apply = function (type) {
      bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === type)); });
      items.forEach(function (it) { it.hidden = !(type === 'all' || it.getAttribute('data-type') === type); });
    };
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var t = b.getAttribute('data-filter');
      apply(t);
      history.replaceState(null, '', t === 'all' ? location.pathname : '#' + t);
    });
    var initial = location.hash.slice(1);
    if (initial && bar.querySelector('[data-filter="' + initial + '"]')) apply(initial);
  }

  /* Forms: validate, then show success (prototype) */
  document.querySelectorAll('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      form.classList.add('sent');
      var ok = form.querySelector('.form__ok');
      if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus(); }
    });
  });
  var qType = new URLSearchParams(location.search).get('type');
  if (qType) {
    var radio = document.querySelector('input[name="enquiry_type"][value="' + qType + '"]');
    if (radio) radio.checked = true;
  }
  document.querySelectorAll('form.news').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input');
      if (!input.value || !input.checkValidity()) { input.reportValidity(); return; }
      var note = f.parentNode.querySelector('.news__note');
      if (note) note.textContent = 'Thank you, you’re on the list. (Prototype: nothing was sent.)';
      input.value = '';
    });
  });

  /* Podcast player (prototype, no audio yet) */
  document.querySelectorAll('.player').forEach(function (p) {
    var btn = p.querySelector('.player__btn'), barI = p.querySelector('.player__bar i'), time = p.querySelector('.player__time');
    var total = parseInt(p.getAttribute('data-duration') || '2460', 10), t = 0, tm = null;
    var fmt = function (s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };
    var render = function () { barI.style.width = (t / total * 100) + '%'; time.textContent = fmt(t) + ' / ' + fmt(total); };
    render();
    btn.addEventListener('click', function () {
      var playing = p.classList.toggle('playing');
      btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      if (playing) tm = setInterval(function () { t = Math.min(total, t + 1); render(); if (t >= total) btn.click(); }, 1000);
      else clearInterval(tm);
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
