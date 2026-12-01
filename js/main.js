(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── Dynamic footer year ── */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ── Theme toggle ── */
  var root = document.documentElement;
  var themeBtn = document.querySelector('[data-theme-toggle]');
  var themeMeta = document.getElementById('theme-color-meta');
  var storedTheme = null;

  try {
    storedTheme = localStorage.getItem('theme');
  } catch (e) {}

  function isDark() {
    var attr = root.getAttribute('data-theme');
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function applyThemeMeta(dark) {
    if (themeMeta) {
      themeMeta.setAttribute('content', dark ? '#111318' : '#f4f3ef');
    }
  }

  applyThemeMeta(isDark());

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
      themeBtn.setAttribute(
        'aria-label',
        next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
      applyThemeMeta(next === 'dark');
    });

    if (storedTheme === 'dark' || storedTheme === 'light') {
      themeBtn.setAttribute(
        'aria-label',
        storedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    } else {
      themeBtn.setAttribute(
        'aria-label',
        isDark() ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  /* ── Mobile navigation ── */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');

  if (toggle && menu) {
    var desktopQuery = window.matchMedia('(min-width: 721px)');

    function setMenuOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }

    function isMenuOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    toggle.addEventListener('click', function () {
      setMenuOpen(!isMenuOpen());
    });

    menu.addEventListener('click', function (event) {
      var target = event.target;
      if (target && target.closest && target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isMenuOpen()) {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!isMenuOpen()) return;
      var t = event.target;
      if (toggle.contains(t) || menu.contains(t)) return;
      setMenuOpen(false);
    });

    function onDesktopChange(event) {
      if (event.matches) setMenuOpen(false);
    }

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', onDesktopChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(onDesktopChange);
    }
  }

  /* ── Section reveals ── */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (revealEls.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-in');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
      );

      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    }
  }
})();

/* ── HAR: clickable activity chips (illustrative signals) ── */
(function () {
  var root = document.getElementById('har-demo');
  if (!root) return;

  var X0 = 64, X1 = 450, LANES = [70, 140, 210], STEP = 2, CLAMP = 22;
  var TAU = Math.PI * 2;

  function spike(t, f, width) {
    var ph = (t * f) % 1;
    var d = Math.min(ph, 1 - ph);
    return Math.exp(-Math.pow(d / width, 2));
  }
  function wobble(t, seed) {
    return Math.sin(t * 7.3 + seed) * 0.6 + Math.sin(t * 13.1 + seed * 2) * 0.4;
  }

  // Each activity returns [x, y, z] offsets in pixels for a time t (seconds).
  var ACT = {
    walking: function (t) { var f = 1.8;
      return [12 * Math.sin(TAU * f * t), -14 * Math.sin(TAU * f * t + 0.6), 8 * Math.sin(TAU * f * t + 1.2)]; },
    jogging: function (t) { var f = 2.7;
      return [18 * Math.sin(TAU * f * t), -22 * Math.sin(TAU * f * t + 0.4), 14 * Math.sin(TAU * f * t + 1)]; },
    upstairs: function (t) { var f = 1.5, s = spike(t, f, 0.06);
      return [7 * Math.sin(TAU * f * t), -6 * Math.sin(TAU * f * t) - 16 * s + 5, 6 * Math.sin(TAU * f * t + 1) - 9 * s - 6]; },
    downstairs: function (t) { var f = 1.7, s = spike(t, f, 0.05);
      return [8 * Math.sin(TAU * f * t + 0.5), -22 * s + 7 * Math.sin(TAU * f * t), 11 * s - 5 * Math.sin(TAU * f * t) + 6]; },
    sitting: function (t) { return [1.2 * wobble(t, 1) + 12, 1.2 * wobble(t, 2) - 14, 1.2 * wobble(t, 3) + 6]; },
    standing: function (t) { var sway = Math.sin(TAU * 0.3 * t);
      return [3 * sway + 1.5 * wobble(t, 4) - 6, 2 * sway + 1.2 * wobble(t, 5) + 12, 1.5 * wobble(t, 6) - 4]; }
  };

  var paths = Array.prototype.slice.call(root.querySelectorAll('[data-har-axis]'));
  var chips = Array.prototype.slice.call(root.querySelectorAll('.har-chip'));

  function draw(key) {
    var fn = ACT[key];
    var d = ['', '', ''];
    for (var x = X0; x <= X1; x += STEP) {
      var v = fn((x - X0) / (X1 - X0) * 10);
      for (var i = 0; i < 3; i++) {
        var y = LANES[i] + Math.max(-CLAMP, Math.min(CLAMP, v[i]));
        d[i] += (x === X0 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      }
    }
    paths.forEach(function (p, i) { p.setAttribute('d', d[i]); });
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-har') === key ? 'true' : 'false');
    });
  }

  chips.forEach(function (c) {
    var key = c.getAttribute('data-har');
    c.addEventListener('click', function () { draw(key); });
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); draw(key); }
    });
  });
  draw('walking');
})();
