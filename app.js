(function () {
  document.querySelectorAll('img[data-img]').forEach(function (i) { var s = (window.NAWA_IMG || {})[i.dataset.img]; if (s) i.src = s; });
  var nav = document.getElementById('nav');
  var wordmark = document.getElementById('heroWordmark');
  var cup = document.getElementById('heroCup');
  var copy = document.getElementById('heroCopy');

  var params = new URLSearchParams(location.search);
  var shot = params.get('shot');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll-linked product motion ---------- */
  var movers = [];
  if (!reduce && shot === null) {
    document.querySelectorAll('.product, .beans').forEach(function (sec) {
      var media = sec.querySelector('.product__media img') || sec.querySelector('.beans__media img');
      if (!media) return;
      movers.push({
        sec: sec,
        media: media,
        shadow: sec.querySelector('.product__shadow'),
        copy: sec.querySelector('.product__copy') || sec.querySelector('.beans__copy'),
        dir: sec.getAttribute('data-side') === 'left' ? -1 : 1
      });
    });
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function moveProducts() {
    if (!movers.length) return;
    var vh = window.innerHeight || 800;
    for (var i = 0; i < movers.length; i++) {
      var m = movers[i];
      var r = m.sec.getBoundingClientRect();
      if (r.bottom < -vh * 0.3 || r.top > vh * 1.3) continue;
      var p = clamp01((vh - r.top) / (vh + r.height));
      var c = p * 2 - 1;
      var near = 1 - Math.abs(c);
      var y = c * vh * 0.07;
      var s = 0.9 + near * 0.16;
      var x = -c * m.dir * 34;
      var rot = c * m.dir * 1.6;
      m.media.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + s.toFixed(3) + ') rotate(' + rot.toFixed(2) + 'deg)';
      if (m.shadow) m.shadow.style.transform = 'translateX(-50%) scale(' + (0.84 + near * 0.22).toFixed(3) + ')';
      if (m.copy) m.copy.style.transform = 'translate3d(0,' + (-c * vh * 0.02).toFixed(2) + 'px,0)';
    }
  }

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
    moveProducts();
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


