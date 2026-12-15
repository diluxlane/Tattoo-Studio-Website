/* ============================================================
   Tattoo Studio — Nancy — motion
   GSAP + ScrollTrigger + Lenis
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  var hasLenis = typeof window.Lenis !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (hasLenis && !reduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      touchMultiplier: 1.6
    });
    if (hasGSAP) {
      window.__lenis = lenis;
      lenis.on('scroll', hasST ? ScrollTrigger.update : function () {});
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }

  function scrollToTarget(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset;
    if (lenis) lenis.scrollTo(top, { offset: -10 });
    else window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------- word split ---------- */
  function splitWords(el) {
    if (!el || el.dataset.splitDone === '1') return [];
    var nodes = Array.prototype.slice.call(el.childNodes);
    var frag = document.createDocumentFragment();
    var words = [];

    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var parts = node.textContent.split(/(\s+)/);
        parts.forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            var outer = document.createElement('span');
            outer.className = 'w';
            var inner = document.createElement('span');
            inner.className = 'wi';
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
            words.push(inner);
          }
        });
      } else if (node.nodeName === 'BR') {
        frag.appendChild(node.cloneNode());
      } else {
        frag.appendChild(node.cloneNode(true));
      }
    });

    el.innerHTML = '';
    el.appendChild(frag);
    el.dataset.splitDone = '1';
    return words;
  }

  var splitTargets = document.querySelectorAll('[data-split]');
  Array.prototype.forEach.call(splitTargets, function (el) {
    var words = splitWords(el);
    if (!words.length) return;
    if (reduced || !hasGSAP) return;
    gsap.set(words, { yPercent: 108 });
  });

  /* ---------- loader + intro ---------- */
  var loader = document.getElementById('loader');
  var counter = document.getElementById('loaderCount');
  var heroTitleWords = document.querySelectorAll('.hero__line > span');

  function hideLoader() {
    if (!loader) return;
    if (reduced || !hasGSAP) {
      loader.style.display = 'none';
      document.body.classList.remove('is-locked');
      return;
    }
    gsap.timeline()
      .to(loader.querySelector('.loader__word'), { opacity: 0, y: -14, duration: 0.5, ease: 'power2.inOut' }, 0)
      .to(loader.querySelector('.loader__count'), { opacity: 0, duration: 0.3 }, 0)
      .to(loader, {
        yPercent: -100,
        duration: 1.05,
        ease: 'expo.inOut',
        onComplete: function () {
          loader.style.display = 'none';
          document.body.classList.remove('is-locked');
        }
      }, 0.18)
      .add(heroIntro(), 0.55);
  }

  function heroIntro() {
    if (!hasGSAP) return function () {};
    var tl = gsap.timeline();
    tl.to(heroTitleWords, { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: 0.09 }, 0)
      .from('.hero__sub', { opacity: 0, y: 16, duration: 0.9, ease: 'power2.out' }, 0.35)
      .from('.hero__pager', { opacity: 0, y: 12, duration: 0.8, ease: 'power2.out' }, 0.5)
      .from('.nav__brand, .nav__links a', { opacity: 0, y: -10, duration: 0.8, ease: 'power2.out', stagger: 0.06 }, 0.25)
      .from('.hero__frame span', { opacity: 0, scale: 0.7, duration: 0.9, ease: 'power2.out', stagger: 0.05 }, 0.6)
      .from('.hero__slide.is-active img', { scale: 1.14, duration: 1.8, ease: 'power2.out' }, 0);
    return tl;
  }

  document.body.classList.add('is-locked');

  if (reduced || !hasGSAP) {
    hideLoader();
  } else {
    var progress = { v: 0 };
    gsap.set(heroTitleWords, { yPercent: 108 });
    var introTl = gsap.timeline({ onComplete: hideLoader });
    introTl
      .to(loader.querySelector('.loader__word'), { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
      .to(progress, {
        v: 100,
        duration: 1.35,
        ease: 'power1.inOut',
        onUpdate: function () {
          if (counter) counter.textContent = Math.round(progress.v);
        }
      }, 0.15);
    window.addEventListener('load', function () {
      if (introTl.progress() < 1) introTl.timeScale(2.6);
    });
    setTimeout(function () { if (introTl.progress() < 1) introTl.timeScale(6); }, 2600);
  }

  /* ---------- hero slider ---------- */
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll('.hero__slide'));
  var heroDots = Array.prototype.slice.call(document.querySelectorAll('.hero__pager button'));
  var heroIndex = 0;
  var heroTimer = null;

  function goHero(i) {
    if (!heroSlides.length) return;
    heroIndex = (i + heroSlides.length) % heroSlides.length;
    heroSlides.forEach(function (s, k) {
      var on = k === heroIndex;
      if (hasGSAP && !reduced) {
        gsap.to(s, { opacity: on ? 1 : 0, duration: on ? 1.1 : 0.9, ease: 'power2.inOut', overwrite: true });
        if (on) {
          gsap.fromTo(s.querySelector('img'), { scale: 1.12 }, { scale: 1.02, duration: 7, ease: 'none', overwrite: true });
        }
      } else {
        s.classList.toggle('is-active', on);
      }
    });
    heroDots.forEach(function (d, k) {
      d.classList.toggle('is-active', k === heroIndex);
      d.setAttribute('aria-selected', k === heroIndex ? 'true' : 'false');
    });
  }

  heroDots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      goHero(i);
      restartHeroTimer();
    });
  });

  function restartHeroTimer() {
    if (reduced) return;
    clearInterval(heroTimer);
    heroTimer = setInterval(function () { goHero(heroIndex + 1); }, 6800);
  }
  restartHeroTimer();

  /* ---------- studio slider ---------- */
  var studioImgs = Array.prototype.slice.call(document.querySelectorAll('#studioFrames img'));
  var studioDots = Array.prototype.slice.call(document.querySelectorAll('.studio__pager button'));
  studioDots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      studioImgs.forEach(function (img, k) { img.classList.toggle('is-active', k === i); });
      studioDots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === i);
        d.setAttribute('aria-selected', k === i ? 'true' : 'false');
      });
    });
  });

  /* ---------- scroll reveals ---------- */
  if (hasST && !reduced) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-split]'), function (el) {
      var words = el.querySelectorAll('.wi');
      if (!words.length) return;
      gsap.to(words, {
        yPercent: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.035,
        scrollTrigger: { trigger: el, start: 'top 72%', once: true }
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-reveal]'), function (el) {
      if (el.classList.contains('tattoo')) return;
      gsap.from(el, {
        opacity: 0,
        y: 26,
        duration: 1.05,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 76%', once: true }
      });
    });

    /* tattoo grid: stagger per figure */
    Array.prototype.forEach.call(document.querySelectorAll('.tattoo'), function (fig, i) {
      gsap.from(fig, {
        opacity: 0,
        y: 40,
        duration: 1.1,
        ease: 'power2.out',
        delay: (i % 3) * 0.08,
        scrollTrigger: { trigger: fig, start: 'top 82%', once: true }
      });
    });

    /* parallax layers */
    var heroMedia = document.querySelector('.hero__slides');
    if (heroMedia) {
      gsap.to(heroMedia, {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    var bookingBg = document.querySelector('.booking__bg');
    if (bookingBg) {
      gsap.fromTo(bookingBg, { yPercent: -7 }, {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: '.booking', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll('.tattoo img, .artist__media img, .faq__media img'), function (img) {
      gsap.fromTo(img, { yPercent: -3 }, {
        yPercent: 3,
        ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var lastY = 0;
  var menu = document.getElementById('menu');
  var toggle = document.getElementById('navToggle');

  function onScroll() {
    var y = window.pageYOffset;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 24);
      if (y > 240 && y > lastY + 4 && !(menu && menu.classList.contains('is-open'))) {
        nav.classList.add('is-hidden');
      } else if (y < lastY - 4 || y < 240) {
        nav.classList.remove('is-hidden');
      }
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('is-locked', open);
      if (open && hasGSAP && !reduced) {
        gsap.from('.menu__links a', { y: 26, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out', delay: 0.1 });
      }
    });
  }

  /* anchor links */
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href === '#') { e.preventDefault(); return; }
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(target);
    });
  });

  /* ---------- accordion ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.acc__item'));
  items.forEach(function (item) {
    var btn = item.querySelector('.acc__q');
    var panel = item.querySelector('.acc__a');

    function setHeight(open) {
      if (open) {
        panel.style.height = 'auto';
        var h = panel.offsetHeight;
        panel.style.height = '0px';
        if (hasGSAP && !reduced) {
          gsap.to(panel, { height: h, duration: 0.55, ease: 'power2.inOut', onComplete: function () { panel.style.height = 'auto'; } });
        } else {
          panel.style.height = 'auto';
        }
      } else {
        if (hasGSAP && !reduced) {
          gsap.to(panel, { height: 0, duration: 0.45, ease: 'power2.inOut' });
        } else {
          panel.style.height = '0px';
        }
      }
    }

    if (item.classList.contains('is-open')) {
      panel.style.height = 'auto';
    } else {
      panel.style.height = '0px';
    }

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      items.forEach(function (other) {
        if (other !== item && other.classList.contains('is-open')) {
          other.classList.remove('is-open');
          other.querySelector('.acc__q').setAttribute('aria-expanded', 'false');
          var p = other.querySelector('.acc__a');
          if (hasGSAP && !reduced) gsap.to(p, { height: 0, duration: 0.4, ease: 'power2.inOut' });
          else p.style.height = '0px';
        }
      });
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      setHeight(!isOpen);
      if (hasST) setTimeout(function () { ScrollTrigger.refresh(); }, 620);
    });
  });

  /* ---------- form ---------- */
  var form = document.getElementById('bookingForm');
  var note = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (input) {
        var field = input.closest('.field');
        var valid = input.value.trim().length > 0;
        if (input.type === 'email') valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
        field.classList.toggle('has-error', !valid);
        if (!valid && ok) { input.focus(); ok = false; }
      });
      if (!note) return;
      if (!ok) {
        note.textContent = 'Vérifie les champs marqués : le nom, l\'e-mail et ton projet sont nécessaires.';
        note.className = 'form__note is-err';
        return;
      }
      note.textContent = 'Merci — ton message est prêt. Ce site est une démonstration : rien n\'a été envoyé.';
      note.className = 'form__note is-ok';
      form.reset();
    });
  }

  /* dead links: concept project, they open the credit card instead */
  Array.prototype.forEach.call(document.querySelectorAll('[data-credits]'), function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (typeof openModal === 'function') openModal();
    });
  });

  /* ---------- credits modal ---------- */
  var modal = document.getElementById('creditsModal');
  var infoBtn = document.getElementById('infoBtn');
  var modalClose = document.getElementById('modalClose');

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    if (hasGSAP && !reduced) {
      gsap.fromTo('.modal__card', { opacity: 0, y: 18, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power2.out' });
    }
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('is-locked');
  }
  if (infoBtn) infoBtn.addEventListener('click', openModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeMenu(); }
  });

  /* ---------- refresh triggers after fonts/images ---------- */
  if (hasST) {
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }
})();
