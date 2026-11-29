(function () {
  document.querySelectorAll('img[data-img]').forEach(function (i) { var s = (window.NAWA_IMG || {})[i.dataset.img]; if (s) i.src = s; });
  var nav = document.getElementById('nav');
  var wordmark = document.getElementById('heroWordmark');
  var cup = document.getElementById('heroCup');
  var copy = document.getElementById('heroCopy');

  var params = new URLSearchParams(location.search);
  var shot = params.get('shot');

  /* ---------- scroll-linked hero ---------- */
  var raf = false;
  function paint() {
    raf = false;
    var y = window.scrollY || window.pageYOffset;
    var h = window.innerHeight || 800;
    var p = Math.min(1, Math.max(0, y / (h * 0.9)));
    var eased = p * p * (3 - 2 * p);

    if (window.innerWidth > 960) {
      wordmark.style.transform =
        'translateY(calc(-50% - ' + (eased * h * 0.34) + 'px)) scale(' + (1 - eased * 0.84) + ')';
      wordmark.style.opacity = String(Math.max(0, 1 - Math.pow(p, 1.4) * 1.15));
      cup.style.transform =
        'translateX(-50%) translateY(' + (eased * 90) + 'px) scale(' + (1 + eased * 0.05) + ')';
      cup.style.opacity = String(Math.max(0, 1 - p * 1.5));
      copy.style.opacity = String(Math.max(0, 1 - p * 2.2));
      copy.style.transform = 'translateY(calc(-50% - ' + (p * 46) + 'px))';
    }
    nav.classList.toggle('is-stuck', y > 30);
  }
  function onScroll() {
    if (!raf) { raf = true; requestAnimationFrame(paint); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  paint();

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !shot) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.18 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- language toggle ---------- */
  var langBtn = document.getElementById('langBtn');
  var arabic = {};
  var isEnglish = false;
  document.querySelectorAll('[data-en]').forEach(function (el) {
    arabic[el.dataset.en] = el.innerHTML;
  });
  langBtn.addEventListener('click', function () {
    isEnglish = !isEnglish;
    document.documentElement.lang = isEnglish ? 'en' : 'ar';
    document.documentElement.dir = isEnglish ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-en]').forEach(function (el) {
      el.innerHTML = isEnglish ? el.dataset.en : arabic[el.dataset.en];
    });
    langBtn.textContent = isEnglish ? 'AR' : 'EN';
    paint();
  });

  /* ---------- screenshot mode ---------- */
  if (shot !== null) {
    document.documentElement.classList.add('shot-mode', 'shot-only');
    var idx = parseInt(shot, 10) || 0;
    var targets = [document.getElementById('hero'),
                   document.getElementById('p1'),
                   document.getElementById('p2'),
                   document.getElementById('p3'),
                   document.getElementById('beans'),
                   document.getElementById('footer')];
    var target = targets[Math.min(idx, targets.length - 1)];
    if (idx === 5) {
      document.documentElement.classList.add('is-footer');
    } else {
      target.classList.add('shot-target');
    }
    window.scrollTo(0, 0);
    paint();
  }
})();
