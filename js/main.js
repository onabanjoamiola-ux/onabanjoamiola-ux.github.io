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

/* ── HAR: interactive activity explorer (illustrative signals) ── */
(function () {
  var root = document.getElementById('har-demo');
  if (!root) return;

  var X0 = 64, X1 = 450, LANES = [92, 160, 228], STEP = 2;
  var TAU = Math.PI * 2;

  function spike(t, f, width) {
    var ph = (t * f) % 1;
    var d = Math.min(ph, 1 - ph);
    return Math.exp(-Math.pow(d / width, 2));
  }
  function wobble(t, seed) {
    return Math.sin(t * 7.3 + seed) * 0.6 + Math.sin(t * 13.1 + seed * 2) * 0.4;
  }

  // Each activity returns [side, up, forward] in pixels (negative = up on screen).
  var ACT = {
    walking: {
      title: 'walking', recall: 97,
      caption: 'A steady, repeating rhythm of about two steps a second.',
      fn: function (t) { var f = 1.8;
        return [12 * Math.sin(TAU * f * t), -16 * Math.sin(TAU * 2 * f * t + 0.6), 8 * Math.sin(TAU * f * t + 1.2)]; }
    },
    jogging: {
      title: 'jogging', recall: 98,
      caption: 'A faster rhythm, nearly three strides a second, with much bigger swings.',
      fn: function (t) { var f = 2.7;
        return [20 * Math.sin(TAU * f * t), -27 * Math.sin(TAU * 2 * f * t + 0.4), 15 * Math.sin(TAU * f * t + 1)]; }
    },
    upstairs: {
      title: 'going upstairs', recall: 65,
      caption: 'A rhythm close to walking, but each step lands with a sharp jolt and the body leans forward. Easy to confuse with going downstairs.',
      fn: function (t) { var f = 1.5, s = spike(t, f, 0.06);
        return [7 * Math.sin(TAU * f * t), -6 * Math.sin(TAU * f * t) - 20 * s + 6, 6 * Math.sin(TAU * f * t + 1) - 10 * s - 8]; }
    },
    downstairs: {
      title: 'going downstairs', recall: 73,
      caption: 'Like going up, but the jolts land harder and the body leans back. This was the hardest pair to tell apart.',
      fn: function (t) { var f = 1.7, s = spike(t, f, 0.05);
        return [8 * Math.sin(TAU * f * t + 0.5), -26 * s + 8 * Math.sin(TAU * f * t), 12 * s - 5 * Math.sin(TAU * f * t) + 8]; }
    },
    sitting: {
      title: 'sitting', recall: 100,
      caption: 'Almost no movement. The angle the phone rests at is what gives it away.',
      fn: function (t) { return [1.2 * wobble(t, 1) + 14, 1.2 * wobble(t, 2) - 18, 1.2 * wobble(t, 3) + 6]; }
    },
    standing: {
      title: 'standing', recall: 88,
      caption: 'Still, with a slight sway, and the phone held at a different angle from sitting. Few examples made it harder to learn.',
      fn: function (t) { var sway = Math.sin(TAU * 0.3 * t);
        return [3 * sway + 1.5 * wobble(t, 4) - 6, 2 * sway + 1.2 * wobble(t, 5) + 14, 1.5 * wobble(t, 6) - 4]; }
    }
  };

  var paths = Array.prototype.slice.call(root.querySelectorAll('[data-har-axis]'));
  var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-har]'));
  var caption = root.querySelector('[data-har-caption]');
  var recall = root.querySelector('[data-har-recall]');
  var title = root.querySelector('#har-demo-title');
  var order = buttons.map(function (b) { return b.getAttribute('data-har'); });
  var current = 'walking';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(key) {
    var a = ACT[key];
    var d = ['', '', ''];
    for (var x = X0; x <= X1; x += STEP) {
      var t = (x - X0) / (X1 - X0) * 10;
      var v = a.fn(t);
      for (var i = 0; i < 3; i++) {
        var y = LANES[i] + Math.max(-30, Math.min(30, v[i]));
        d[i] += (x === X0 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      }
    }
    paths.forEach(function (p, i) {
      p.setAttribute('d', d[i]);
      if (!reduce && p.getTotalLength) {
        var len = p.getTotalLength();
        p.style.transition = 'none';
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        p.getBoundingClientRect();
        p.style.transition = '';
        p.style.strokeDashoffset = 0;
      }
    });
    caption.textContent = a.caption;
    recall.textContent = a.recall + '% OF THE TIME';
    title.textContent = 'Illustrative phone motion signal for ' + a.title;
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-har') === key ? 'true' : 'false');
    });
    current = key;
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { draw(b.getAttribute('data-har')); });
  });
  root.querySelector('svg').addEventListener('click', function () {
    draw(order[(order.indexOf(current) + 1) % order.length]);
  });
  root.querySelector('svg').style.cursor = 'pointer';
  draw('walking');
})();
