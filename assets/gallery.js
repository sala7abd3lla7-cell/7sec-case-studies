/* معرض + لايت بوكس بالـJS العادي. بيشتغل على أي عدد .gallery__btn جوه [data-gallery]. اتجاه الصفحة بيتقرا من أقرب [dir]. */
(function () {
  var galleries = document.querySelectorAll('[data-gallery]');
  if (!galleries.length) return;
  var lb, img, cap, num, prevB, nextB, items = [], cur = 0, opener = null, rtl = false;
  var SVG = function (d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var X = SVG('M5 5l14 14M19 5L5 19'), L = SVG('M15 5l-7 7 7 7'), R = SVG('M9 5l7 7-7 7');
  var T = {
    ar: { close: 'إغلاق', prev: 'السابقة', next: 'التالية', dlg: 'معرض الصور' },
    en: { close: 'Close', prev: 'Previous', next: 'Next', dlg: 'Photo gallery' }
  };

  function build() {
    lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<span class="lb__n" aria-live="polite"></span>' +
      '<button class="lb__close" type="button">' + X + '</button>' +
      '<button class="lb__prev" type="button"></button><button class="lb__next" type="button"></button>' +
      '<figure class="lb__fig"><img class="lb__img" alt=""><figcaption class="lb__cap"></figcaption></figure>';
    document.body.appendChild(lb);
    img = lb.querySelector('.lb__img'); cap = lb.querySelector('.lb__cap'); num = lb.querySelector('.lb__n');
    prevB = lb.querySelector('.lb__prev'); nextB = lb.querySelector('.lb__next');
    lb.querySelector('.lb__close').onclick = close;
    prevB.onclick = function () { go(-1); };
    nextB.onclick = function () { go(1); };
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__fig')) close(); });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var d = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(d) > 50) go((d < 0) !== rtl ? 1 : -1); // سحب لليسار = التالية في LTR، والعكس في RTL
    }, { passive: true });
  }

  function show(i) {
    cur = (i + items.length) % items.length;
    var s = items[cur];
    img.src = s.src; img.alt = s.alt; cap.textContent = s.alt;
    num.textContent = (cur + 1) + ' / ' + items.length;
    var n = items[(cur + 1) % items.length];
    if (n) { new Image().src = n.src; }
  }
  function go(d) { if (items.length > 1) show(cur + d); }

  function open(list, i, btn, dir, lang) {
    if (!lb) build();
    items = list; opener = btn; rtl = dir === 'rtl';
    var t = T[lang] || T.ar;
    lb.dir = dir;
    lb.setAttribute('aria-label', t.dlg);
    lb.querySelector('.lb__close').setAttribute('aria-label', t.close);
    prevB.setAttribute('aria-label', t.prev); nextB.setAttribute('aria-label', t.next);
    prevB.innerHTML = rtl ? R : L; nextB.innerHTML = rtl ? L : R; // السهم يشاور ناحية الاتجاه الحقيقي
    if (items.length < 2) lb.setAttribute('data-single', ''); else lb.removeAttribute('data-single');
    show(i);
    lb.classList.add('is-open'); document.body.classList.add('lb-lock');
    lb.querySelector('.lb__close').focus();
  }
  function close() {
    lb.classList.remove('is-open'); document.body.classList.remove('lb-lock');
    img.removeAttribute('src');
    if (opener) opener.focus();
  }

  document.addEventListener('keydown', function (e) {
    if (!lb || !lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
    else if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
    else if (e.key === 'Tab') { // حبس الفوكس جوه الدايلوج
      var v = [].filter.call(lb.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
      if (!v.length) return;
      var k = v.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); v[v.length - 1].focus(); }
      else if (!e.shiftKey && k === v.length - 1) { e.preventDefault(); v[0].focus(); }
    }
  });

  [].forEach.call(galleries, function (g) {
    var d = g.closest('[dir]'), dir = d ? d.getAttribute('dir') : 'rtl';
    var l = g.closest('[lang]'), lang = l ? l.getAttribute('lang') : 'ar';
    var btns = [].slice.call(g.querySelectorAll('.gallery__btn'));
    var list = btns.map(function (b) {
      var im = b.querySelector('img');
      return { src: b.getAttribute('data-full') || im.currentSrc || im.src, alt: im.alt };
    });
    btns.forEach(function (b, i) { b.addEventListener('click', function () { open(list, i, b, dir, lang); }); });

    // عدّاد الموبايل «2 / 6» حسب الصورة الظاهرة
    var c = g.parentNode.querySelector('.gallery__count');
    if (c && 'IntersectionObserver' in window) {
      var set = function (i) { c.textContent = (i + 1) + ' / ' + btns.length; };
      set(0);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) set(btns.indexOf(e.target.querySelector('.gallery__btn')));
        });
      }, { root: g, threshold: 0.6 });
      [].forEach.call(g.querySelectorAll('.gallery__item'), function (it) { io.observe(it); });
    }
  });
})();
