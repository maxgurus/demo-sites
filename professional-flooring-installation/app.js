// Premium theme behaviour: mobile menu, one-time section reveals, word by word tagline.
// No scroll listeners: everything runs on IntersectionObserver. Add ?shot=1 to the URL to skip motion (used for screenshots).
(function () {
  var root = document.documentElement;
  var still = root.classList.contains('no-motion');

  // ---- mobile menu
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  }
  if (btn && nav) {
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
    });
    var wide = window.matchMedia('(min-width: 900px)');
    var onWide = function () { if (wide.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  if (!('IntersectionObserver' in window) || still) return;

  // ---- sections rise and fade in once
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); seen.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  document.querySelectorAll('main > section:not(.hero):not(.page-hero), .site-footer').forEach(function (el) {
    el.classList.add('reveal');
    seen.observe(el);
  });

  // ---- tagline: each word goes from muted to full colour as it crosses a trigger line 70% down the screen
  document.querySelectorAll('[data-words]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.textContent = '';
    var spans = words.map(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      return s;
    });
    var lit = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        // on while inside the area above the trigger line, and stays on once it has scrolled off the top
        en.target.classList.toggle('on', en.isIntersecting || en.boundingClientRect.top < 0);
      });
    }, { rootMargin: '0px 0px -30% 0px', threshold: 0 });
    spans.forEach(function (s) { lit.observe(s); });
  });
})();
