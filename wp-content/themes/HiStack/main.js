/*!
 * HiStack Theme - Core JavaScript
 * Version:     2.0.0
 * Author:      HiStack (https://www.histack.rs/)
 * Description: Front-end behaviour of the HiStack theme: navigation and mega menus,
 *              search, sliders, reveal animations, cookie consent and interactive
 *              product previews. Dependency-free vanilla JavaScript.
 * License:     Proprietary. Copyright (c) 2025-2026 HiStack. All rights reserved.
 *              Not licensed for use outside www.histack.rs.
 * Contact:     contact@histack.rs
 *
 * Structure
 *  1. Helpers
 *  2. Preloader
 *  3. Header: desktop mega menu overlay
 *  4. Header: language switcher
 *  5. Header: mobile menu
 *  6. Header: search popup + search results
 *  7. Anchor links: clean URL hash
 *  8. Footer: current year
 *  9. Sliders (Swiper): portfolio + carousel 2
 * 10. Testimonial slider
 * 11. Scroll to top button
 * 12. Lazy background images
 * 13. Custom select dropdown icons
 * 14. Searchable list filter
 * 15. Client logos marquee (hero)
 * 16. Cookie consent (banner, settings, Statcounter)
 * 17. Reveal animations (replaces AOS)
 * 18. Global functions called from inline HTML (onclick / onsubmit)
 * 19. Image preloading for sliders, filters and scroll stories
 * 20. Portal login demo (home page card and Usluge mega menu)
 * 21. Build demo (home page)
 * 22. Hero background: WebGL planet at sunrise (full-height heroes, SR and EN)
 * 23. Thank-you page after a newsletter signup
 *
 * Every block checks that its elements exist before using them, so one missing
 * element on a page can no longer stop the rest of the script.
 */


/* ==========================================================================
   1. Helpers
   ========================================================================== */

var HS = {
  byId: function (id) { return document.getElementById(id); },
  // Lowercase and strip Serbian diacritics, so "kolacici" matches "Kolačići"
  normalize: function (str) {
    return (str || '')
      .toLowerCase()
      .replace(/č|ć/g, 'c')
      .replace(/š/g, 's')
      .replace(/ž/g, 'z')
      .replace(/đ/g, 'dj');
  }
};


/* ==========================================================================
   2. Preloader
   Fades out and removes #preloader once the page has fully loaded.
   ========================================================================== */

window.addEventListener('load', function () {
  var preloader = HS.byId('preloader');
  if (!preloader) return;

  preloader.classList.add('opacity-0', 'pointer-events-none');
  setTimeout(function () { preloader.remove(); }, 500);
});


/* ==========================================================================
   3. Header: desktop mega menu overlay
   Darkens the page and makes the header opaque while a dropdown is open.
   ========================================================================== */

(function () {
  var hoverElements = document.querySelectorAll('.hoverElement');
  var overlay = HS.byId('header-black-overlay-on-hover');
  var header = document.querySelector('header');
  if (!hoverElements.length || !overlay || !header) return;

  function open() {
    overlay.classList.remove('opacity-0', 'pointer-events-none');
    overlay.classList.add('opacity-70', 'pointer-events-auto');
    header.classList.remove('bg-opacity-70');
    header.classList.add('bg-opacity-100');
  }

  function close() {
    overlay.classList.remove('opacity-70', 'pointer-events-auto');
    overlay.classList.add('opacity-0', 'pointer-events-none');
    header.classList.remove('bg-opacity-100');
    header.classList.add('bg-opacity-70');
  }

  hoverElements.forEach(function (el) {
    el.addEventListener('mouseenter', open);
    el.addEventListener('mouseleave', function () {
      if (!el.querySelector(':focus-visible')) close();
    });

    // Keyboard: the menu opens on keyboard focus (CSS group-has-[:focus-visible]) and closes when focus leaves it
    el.addEventListener('focusin', function (e) {
      if (e.target.matches(':focus-visible') && el.querySelector('.hoverContent[class*="focus-visible"]')) open();
    });
    el.addEventListener('focusout', function (e) {
      if (!el.contains(e.relatedTarget) && !el.matches(':hover')) close();
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el.contains(document.activeElement)) {
        document.activeElement.blur();
        close();
      }
    });
  });
})();


/* ==========================================================================
   4. Header: language switcher
   Closes the <details class="lang-switcher"> dropdown on outside click,
   Escape, or when the mobile menu closes.
   ========================================================================== */

(function () {
  function closeLang(except) {
    document.querySelectorAll('.lang-switcher[open]').forEach(function (d) {
      if (d !== except) d.removeAttribute('open');
    });
  }

  document.addEventListener('click', function (e) {
    document.querySelectorAll('.lang-switcher[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLang();
  });

  var closeBtn = HS.byId('mobileMenu-iconClose');
  if (closeBtn) closeBtn.addEventListener('click', function () { closeLang(); });
})();


/* ==========================================================================
   5. Header: mobile menu
   Opens/closes #mobileMenu (+ optional #mobileMenu-backdrop) and locks
   page scrolling while it is open. Closes on backdrop click or Escape.
   ========================================================================== */

(function () {
  var menu = HS.byId('mobileMenu');
  var openBtn = HS.byId('mobileMenu-iconOpen');
  var closeBtn = HS.byId('mobileMenu-iconClose');
  var backdrop = HS.byId('mobileMenu-backdrop');
  if (!menu || !openBtn) return;

  function openMenu(e) {
    if (e) e.preventDefault();
    menu.classList.remove('hidden');
    if (backdrop) backdrop.classList.remove('hidden');
    setTimeout(function () { menu.classList.add('open'); }, 10);
    document.body.classList.add('no-scroll');
  }

  function closeMenu() {
    menu.classList.remove('open');
    document.body.classList.remove('no-scroll');
    setTimeout(function () {
      menu.classList.add('hidden');
      if (backdrop) backdrop.classList.add('hidden');
    }, 300);
  }

  openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (backdrop) backdrop.addEventListener('click', closeMenu);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
  });
})();


/* ==========================================================================
   6. Header: search popup + search results
   Opens the full-screen #searchPopup and filters a static list of pages
   as the user types. Serbian or English list is chosen by URL (/en/).
   ========================================================================== */

(function () {
  var popup = HS.byId('searchPopup');
  var openBtn = HS.byId('searchPopup-btnOpen');
  var closeBtn = HS.byId('searchPopup-btnClose');
  var input = HS.byId('search');
  var results = HS.byId('searchResults');

  /* ---- Popup open / close ---- */
  function openPopup() {
    popup.classList.remove('hidden');
    setTimeout(function () {
      popup.classList.add('open');
      if (input) input.focus();
    }, 10);
    document.body.style.overflow = 'hidden';
  }

  function closePopup() {
    popup.classList.remove('open');
    setTimeout(function () { popup.classList.add('hidden'); }, 300);
    document.body.style.overflow = '';
  }

  if (popup && openBtn) openBtn.addEventListener('click', openPopup);
  if (popup && closeBtn) closeBtn.addEventListener('click', closePopup);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && popup && !popup.classList.contains('hidden')) closePopup();
  });

  /* ---- Page index (Serbian URLs follow the folder structure, root-relative) ---- */
  var pagesSR = [
    { name: 'Početna', url: '/' },
    { name: 'Naše usluge', url: '/usluge/' },
    { name: 'Web razvoj', url: '/usluge/web-razvoj.html' },
    { name: 'Razvoj digitalnih proizvoda', url: '/usluge/razvoj-digitalnih-proizvoda.html' },
    { name: 'Razvoj mobilnih aplikacija', url: '/usluge/razvoj-mobilnih-aplikacija.html' },
    { name: 'Rešenja za e-trgovinu', url: '/usluge/resenja-za-e-trgovinu.html' },
    { name: 'O nama', url: '/o-nama.html' },
    { name: 'Projekti', url: '/projekti/' },
    { name: 'Digi svet', url: '/digi-svet/' },
    { name: 'Kontakt', url: '/kontakt.html' },
    { name: 'Resursi', url: '/resursi/' },
    { name: 'Česta pitanja', url: '/resursi/#faq' },
    { name: 'HiStack portal: vodič za korišćenje', url: '/resursi/vodic-za-koriscenje-platforme.html' },
    { name: 'Proces saradnje', url: '/resursi/proces-saradnje.html' },
    { name: 'HiStack Fondacija', url: '/resursi/fondacija.html' },
    { name: 'EU integracije', url: '/resursi/eu-integracije.html' },
    { name: 'Karijera', url: '/resursi/karijera.html' },
    { name: 'Partnerstvo', url: '/resursi/partnerstvo.html' },
    { name: 'Uslovi korišćenja', url: '/resursi/uslovi-koriscenja.html' },
    { name: 'Politika privatnosti', url: '/resursi/politika-privatnosti.html' },
    { name: 'Politika kolačića', url: '/resursi/kolacici.html' },
    { name: 'Pravne informacije', url: '/resursi/pravne-informacije.html' }
  ];

  /* ---- Page index (English URLs, root-relative) ---- */
  var pagesEN = [
    { name: 'Home', url: '/en/' },
    { name: 'Our services', url: '/en/services/' },
    { name: 'Web development', url: '/en/services/web-development.html' },
    { name: 'Digital product development', url: '/en/services/digital-product-development.html' },
    { name: 'Mobile app development', url: '/en/services/mobile-app-development.html' },
    { name: 'E-commerce solutions', url: '/en/services/ecommerce-solutions.html' },
    { name: 'About us', url: '/en/about.html' },
    { name: 'Projects', url: '/en/projects/' },
    { name: 'Digi World', url: '/en/digi-world/' },
    { name: 'Contact', url: '/en/contact.html' },
    { name: 'Resources', url: '/en/resources/' },
    { name: 'Frequently asked questions', url: '/en/resources/#faq' },
    { name: 'HiStack portal: platform guide', url: '/en/resources/platform-guide.html' },
    { name: 'Collaboration process', url: '/en/resources/collaboration-process.html' },
    { name: 'HiStack Foundation', url: '/en/resources/foundation.html' },
    { name: 'EU integration', url: '/en/resources/eu-integration.html' },
    { name: 'Careers', url: '/en/resources/careers.html' },
    { name: 'Partnership', url: '/en/resources/partnership.html' },
    { name: 'Terms of use', url: '/en/resources/terms-of-use.html' },
    { name: 'Privacy policy', url: '/en/resources/privacy-policy.html' },
    { name: 'Cookie policy', url: '/en/resources/cookie-policy.html' },
    { name: 'Legal information', url: '/en/resources/legal-information.html' }
  ];

  var isEnglish = window.location.pathname.indexOf('/en/') === 0;
  var pages = isEnglish ? pagesEN : pagesSR;

  /* ---- Render results ---- */
  function showResults(query) {
    if (!results) return;
    results.innerHTML = '';

    var q = HS.normalize(query.trim());
    if (!q) return;

    var matches = pages.filter(function (item) {
      return HS.normalize(item.name).indexOf(q) !== -1;
    });

    matches.forEach(function (item) {
      var a = document.createElement('a');
      a.href = item.url;
      a.className = 'p-5 w-full border-b border-[#333333] bg-transparent hover:bg-gray-500 hover:bg-opacity-20 text-gray-400 text-base lg:text-[20px] rounded transition-all duration-100';
      a.textContent = item.name;
      results.appendChild(a);
    });

    if (!matches.length) {
      var empty = document.createElement('div');
      empty.className = 'py-2 text-white';
      empty.textContent = isEnglish ? 'No results found' : 'Nema rezultata';
      results.appendChild(empty);
    }
  }

  if (input) {
    input.addEventListener('input', function () { showResults(this.value); });
  }
})();


/* ==========================================================================
   7. Anchor links: clean URL hash
   Scrolls to the #section from the URL on load, then removes the hash
   from the address bar (also after clicking in-page anchor links).
   ========================================================================== */

(function () {
  function clearHash() {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  window.addEventListener('DOMContentLoaded', function () {
    var hash = window.location.hash.substring(1);
    if (!hash) return;
    var el = HS.byId(hash);
    if (el) {
      el.scrollIntoView();
      clearHash();
    }
  });

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a');
    if (!link) return;

    var href = link.getAttribute('href');
    if (!href || href.charAt(0) !== '#') return;
    if (!HS.byId(href.substring(1))) return;

    setTimeout(clearHash, 10);
  });
})();


/* ==========================================================================
   8. Footer: current year
   Fills every #year element (copyright line) with the current year.
   ========================================================================== */

document.querySelectorAll('#year').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});


/* ==========================================================================
   9. Sliders (Swiper)
   Run only when the Swiper library is loaded AND the slider exists,
   so pages without Swiper no longer throw an error.
   ========================================================================== */

(function () {
  if (typeof Swiper === 'undefined') return;

  /* ---- Portfolio slider (homepage, .portfolio-section) ---- */
  document.querySelectorAll('.portfolio-section').forEach(function (root) {
    var el = root.querySelector('.portfolio-swiper');
    if (!el) return;

    new Swiper(el, {
      loop: false,
      speed: 600,
      grabCursor: true,
      watchOverflow: true,
      slidesPerView: 1.25,
      spaceBetween: 20,
      navigation: {
        prevEl: root.querySelector('.portfolio-prev'),
        nextEl: root.querySelector('.portfolio-next')
      },
      scrollbar: {
        el: root.querySelector('.portfolio-scrollbar'),
        draggable: true,
        snapOnRelease: true
      },
      keyboard: { enabled: true, onlyInViewport: true },
      mousewheel: { forceToAxis: true, releaseOnEdges: true },
      a11y: document.documentElement.lang === 'en' ? {
        prevSlideMessage: 'Previous project',
        nextSlideMessage: 'Next project',
        slideLabelMessage: 'Project {{index}} of {{slidesLength}}'
      } : {
        prevSlideMessage: 'Prethodni projekat',
        nextSlideMessage: 'Sledeći projekat',
        slideLabelMessage: 'Projekat {{index}} od {{slidesLength}}'
      },
      breakpoints: {
        450:  { slidesPerView: 1.45, spaceBetween: 20 },
        640:  { slidesPerView: 2.00, spaceBetween: 20 },
        768:  { slidesPerView: 1.25, spaceBetween: 24 },
        1024: { slidesPerView: 1.35, spaceBetween: 28 },
        1280: { slidesPerView: 1.55, spaceBetween: 32 },
        1536: { slidesPerView: 1.80, spaceBetween: 38 }
      }
    });
  });

  /* ---- Carousel 2 (.multiple-slide-carousel-2) ---- */
  if (document.querySelector('.multiple-slide-carousel-2')) {
    window.swiper2 = new Swiper('.multiple-slide-carousel-2', {
      loop: false,
      slidesPerView: 1,
      spaceBetween: 10,
      navigation: {
        nextEl: '.multiple-slide-carousel-2 .swiper-button-next',
        prevEl: '.multiple-slide-carousel-2 .swiper-button-prev'
      },
      breakpoints: {
        320:  { slidesPerView: 1.15, spaceBetween: 10 },
        650:  { slidesPerView: 1.5, spaceBetween: 20 },
        900:  { slidesPerView: 2, spaceBetween: 10 },
        1280: { slidesPerView: 2, spaceBetween: 15 },
        1535: { slidesPerView: 2, spaceBetween: 30 }
      }
    });
  }
})();


/* ==========================================================================
   10. Testimonial slider (#slider-container)
   Three stacked images (active / next / prev) with matching comment and
   author blocks. Works with pagination clicks, image clicks, arrow keys
   and touch swipe.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var root = HS.byId('slider-container');
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll('.slider-image'));
  var pages = Array.prototype.slice.call(root.querySelectorAll('#pagination li'));
  var comments = Array.prototype.slice.call(root.querySelectorAll('#comment-section .tst-item'));
  var authors = Array.prototype.slice.call(root.querySelectorAll("[id^='author-info-']"));
  var total = slides.length;
  var current = 0;
  if (!total) return;

  function goTo(index) {
    current = (index + total) % total;

    slides.forEach(function (el, i) {
      var offset = (i - current + total) % total; // 0 = active, 1 = next, 2 = prev
      el.dataset.pos = offset === 0 ? 'active' : offset === 1 ? 'next' : 'prev';
      el.classList.toggle('is-active', offset === 0);
      el.setAttribute('aria-hidden', offset === 0 ? 'false' : 'true');
    });

    [comments, authors].forEach(function (group) {
      group.forEach(function (el, i) {
        el.classList.toggle('is-active', i === current);
        el.setAttribute('aria-hidden', i === current ? 'false' : 'true');
      });
    });

    pages.forEach(function (li, i) {
      li.classList.toggle('is-active', i === current);
      if (li.firstElementChild) li.firstElementChild.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  }

  pages.forEach(function (li, i) { li.addEventListener('click', function () { goTo(i); }); });
  slides.forEach(function (img, i) { img.addEventListener('click', function () { goTo(i); }); }); // click a side image to bring it forward

  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
  });

  /* ---- Touch swipe (mobile) ---- */
  var startX = null;
  root.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  goTo(0);
});


/* ==========================================================================
   11. Scroll to top button (#scroll-to-top-button)
   Appears after 400px of scrolling; the ring shows reading progress.
   Visibility and position are styled in style.css (.is-visible).
   ========================================================================== */

(function () {
  var btn = HS.byId('scroll-to-top-button');
  if (!btn) return;

  var ring = btn.querySelector('.stt-progress');
  var C = 2 * Math.PI * 22;   // circle circumference (r = 22)
  var SHOW_AFTER = 400;       // px scrolled before the button appears
  var ticking = false;

  if (ring) {
    ring.style.strokeDasharray = C;
    ring.style.strokeDashoffset = C;
  }

  function update() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(y / max, 1) : 0;
    if (ring) ring.style.strokeDashoffset = C * (1 - progress);
    btn.classList.toggle('is-visible', y > SHOW_AFTER);
    ticking = false;
  }

  // addEventListener (not window.onscroll) so it never overwrites other scroll handlers
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);

  btn.addEventListener('click', function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  update();
})();


/* ==========================================================================
   12. Lazy background images ([data-bg])
   Sets background-image only when the element scrolls into view.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var lazyBg = document.querySelectorAll('[data-bg]');
  if (!lazyBg.length) return;

  // Older browsers without IntersectionObserver: load all backgrounds at once
  if (!('IntersectionObserver' in window)) {
    lazyBg.forEach(function (el) { el.style.backgroundImage = el.dataset.bg; });
    return;
  }

  var observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.backgroundImage = entry.target.dataset.bg;
        obs.unobserve(entry.target);
      }
    });
  });
  lazyBg.forEach(function (el) { observer.observe(el); });
});


/* ==========================================================================
   13. Custom select dropdown icons
   Rotates the chevron next to #price-select-dropdown-menu and
   #service-select-dropdown-menu while the select is focused.
   ========================================================================== */

document.querySelectorAll('#price-select-dropdown-menu, #service-select-dropdown-menu').forEach(function (menu) {
  var holder = menu.nextElementSibling;
  var icon = holder ? holder.querySelector('i') : null;
  if (!icon) return;

  menu.addEventListener('focus', function () { icon.style.transform = 'rotate(180deg)'; });
  menu.addEventListener('blur', function () { icon.style.transform = 'rotate(0deg)'; });
  menu.addEventListener('change', function () { menu.blur(); });
});


/* ==========================================================================
   14. Searchable list filter
   Filters items in #custom-scrollbar by the text typed into
   #searchInput-ulList.
   ========================================================================== */

(function () {
  var input = HS.byId('searchInput-ulList');
  if (!input) return;

  var items = document.querySelectorAll('#custom-scrollbar li');

  input.addEventListener('input', function () {
    var filter = HS.normalize(input.value);
    items.forEach(function (item) {
      var text = HS.normalize(item.textContent || item.innerText);
      item.style.display = text.indexOf(filter) !== -1 ? '' : 'none';
    });
  });
})();


/* ==========================================================================
   15. Client logos marquee (hero)
   Continuous auto-scroll that pauses on mouse hover. Can also be moved by hand:
   drag with the mouse, swipe on touch screens (with momentum), or scroll
   horizontally with a trackpad / Shift + mouse wheel. The track holds the logo
   set twice, so the position wraps every half width for a seamless loop.
   ========================================================================== */

(function () {
  var marquee = document.querySelector('.hs-marquee');
  var track = marquee && marquee.querySelector('.hs-marquee-track');
  if (!track) return;

  var LOOP_SECONDS = 40;    // time for one full set to pass (same pace as the old CSS animation)
  var FRICTION = 0.94;      // momentum decay per frame after a swipe
  var RESUME_DELAY = 1200;  // ms before auto-scroll resumes after manual interaction
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var x = 0;                // current offset in px, kept within [0, half)
  var half = 0;             // width of one logo set
  var velocity = 0;         // momentum in px per 60fps frame
  var dragging = false;
  var hovering = false;
  var lastX = 0, lastT = 0;
  var resumeAt = 0;
  var prev = performance.now();

  // JS takes over from the CSS keyframe animation
  track.style.animation = 'none';
  track.style.willChange = 'transform';
  Array.prototype.forEach.call(track.querySelectorAll('img'), function (img) {
    img.draggable = false;
    img.addEventListener('load', measure);
  });

  function measure() {
    var old = half;
    half = track.scrollWidth / 2;
    if (old && half) x = x / old * half; // keep the relative position on resize
  }

  function render() {
    if (half) x = ((x % half) + half) % half;
    track.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
  }

  function pauseAuto() { resumeAt = performance.now() + RESUME_DELAY; }

  function frame(now) {
    var dt = Math.min(now - prev, 50) / 1000; // clamp so a hidden tab does not cause a jump
    prev = now;

    if (!dragging) {
      if (Math.abs(velocity) > 0.05) {
        x += velocity * dt * 60;
        velocity *= Math.pow(FRICTION, dt * 60);
        pauseAuto();
      } else if (!hovering && !reduceMotion.matches && now >= resumeAt && half) {
        x += half / LOOP_SECONDS * dt;
      }
    }

    render();
    requestAnimationFrame(frame);
  }

  /* ---- Mouse hover pauses auto-scroll ---- */
  marquee.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovering = true; });
  marquee.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hovering = false; });

  /* ---- Drag / swipe ---- */
  marquee.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true;
    velocity = 0;
    lastX = e.clientX;
    lastT = e.timeStamp;
    marquee.classList.add('is-dragging');
    if (marquee.setPointerCapture) marquee.setPointerCapture(e.pointerId);
  });

  marquee.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX;
    var dt = Math.max(e.timeStamp - lastT, 1);
    x -= dx;
    velocity = -dx / dt * 16.67; // px per frame, used for momentum on release
    lastX = e.clientX;
    lastT = e.timeStamp;
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    if (e.timeStamp - lastT > 80) velocity = 0; // finger held still before release: no fling
    marquee.classList.remove('is-dragging');
    pauseAuto();
  }
  marquee.addEventListener('pointerup', endDrag);
  marquee.addEventListener('pointercancel', endDrag);

  /* ---- Horizontal trackpad scroll / Shift + wheel (vertical page scroll is left alone) ---- */
  marquee.addEventListener('wheel', function (e) {
    var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!dx) return;
    e.preventDefault();
    velocity = 0;
    x += dx;
    pauseAuto();
  }, { passive: false });

  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();
  requestAnimationFrame(frame);
})();


/* ==========================================================================
   16. Cookie consent (banner, settings, Statcounter)
   Shows a card in the bottom-right corner on the first visit (full width on
   mobile). Statcounter (statistics cookies) is loaded only after consent.
   The choice is stored for 6 months in localStorage and can be changed at any
   time from any element with [data-cookie-settings].
   Cloudflare Web Analytics is cookieless and runs independently of this choice.
   ========================================================================== */

(function () {
  var STORAGE_KEY = 'hsCookieConsent';
  var VERSION = 1;
  var MAX_AGE = 1000 * 60 * 60 * 24 * 182; // about 6 months
  var STATCOUNTER = { project: 13140097, security: 'eb38c2e1' };

  var EN = window.location.pathname.indexOf('/en/') === 0;
  var T = EN ? {
    title: 'We respect your privacy',
    text: 'We use essential technologies to run the website and, with your consent, Statcounter cookies to measure visits. You can change your choice at any time via “Cookie settings” at the bottom of the page.',
    policy: 'Cookie policy', policyUrl: '/en/resources/cookie-policy.html',
    accept: 'Accept all', reject: 'Reject all', customize: 'Customize',
    modalTitle: 'Customize consent settings',
    intro1: 'We use cookies and similar technologies to run the website and, with your consent, to measure visits. Below you will find details about each category.',
    intro2: 'Technologies marked as “Essential” are stored in your browser because the website needs them for its basic functions. Statistics cookies are set only with your consent and you can withdraw it at any time. Basic visit statistics without cookies (Cloudflare Web Analytics) run independently of this choice and store nothing on your device.',
    more: 'Show more', less: 'Show less',
    necessary: 'Essential', always: 'Always active',
    necessaryText: 'Required for the basic functions of the website, such as remembering your cookie choice. They are not used for tracking and contain no personal data.',
    stats: 'Statistics',
    statsText: 'Help us understand how visitors use the website: number of visits, new and returning visits, pages viewed, traffic source, device and browser.',
    cName: 'Name', cProvider: 'Provider', cDuration: 'Duration', cPurpose: 'Purpose',
    rows: {
      necessary: [
        ['hsCookieConsent', 'HiStack', '6 months', 'Stores your cookie choice (local storage).'],
        ['histack-checklist-materijal', 'HiStack', 'Until you clear site data', 'Remembers checked items in the Collaboration process guide (local storage).']
      ],
      stats: [
        ['is_unique and other Statcounter cookies', 'Statcounter', 'Set by Statcounter', 'Distinguishes new from returning visits. <a href="https://statcounter.com/about/legal/" target="_blank" rel="noopener" class="text-[13px] text-[#D81535] underline underline-offset-2 hover:text-[#333333]">Statcounter policy</a>']
      ]
    },
    save: 'Save my settings', close: 'Close', toggle: 'Allow statistics cookies'
  } : {
    title: 'Poštujemo vašu privatnost',
    text: 'Koristimo neophodne tehnologije za rad sajta i, uz vaš pristanak, kolačiće servisa Statcounter za statistiku poseta. Izbor možete promeniti u bilo kom trenutku preko linka „Podešavanja kolačića“ u dnu stranice.',
    policy: 'Politika kolačića', policyUrl: '/resursi/kolacici.html',
    accept: 'Prihvati sve', reject: 'Odbij sve', customize: 'Prilagodi',
    modalTitle: 'Prilagodite podešavanja saglasnosti',
    intro1: 'Koristimo kolačiće i slične tehnologije za rad sajta i, uz vaš pristanak, za statistiku poseta. U nastavku ćete pronaći detaljne informacije o svakoj kategoriji.',
    intro2: 'Tehnologije označene kao „Neophodne“ čuvaju se u vašem pregledaču jer su potrebne za osnovne funkcije sajta. Statistički kolačići postavljaju se samo uz vaš pristanak, koji možete povući u bilo kom trenutku. Osnovna statistika poseta bez kolačića (Cloudflare Web Analytics) radi nezavisno od ovog izbora i ništa ne čuva na vašem uređaju.',
    more: 'Prikaži više', less: 'Prikaži manje',
    necessary: 'Neophodni', always: 'Uvek aktivni',
    necessaryText: 'Potrebni su za osnovne funkcije sajta, kao što je pamćenje vašeg izbora za kolačiće. Ne koriste se za praćenje i ne sadrže lične podatke.',
    stats: 'Statistika',
    statsText: 'Pomažu nam da razumemo kako posetioci koriste sajt: broj poseta, nove i ponovljene posete, posećene stranice, izvor posete, uređaj i pregledač.',
    cName: 'Naziv', cProvider: 'Pružalac', cDuration: 'Trajanje', cPurpose: 'Svrha',
    rows: {
      necessary: [
        ['hsCookieConsent', 'HiStack', '6 meseci', 'Pamti vaš izbor za kolačiće (lokalno skladište).'],
        ['histack-checklist-materijal', 'HiStack', 'Dok ne obrišete podatke sajta', 'Pamti označene stavke u vodiču Proces saradnje (lokalno skladište).']
      ],
      stats: [
        ['is_unique i ostali Statcounter kolačići', 'Statcounter', 'Određuje Statcounter', 'Razlikuje nove od ponovljenih poseta. <a href="https://statcounter.com/about/legal/" target="_blank" rel="noopener" class="text-[13px] text-[#D81535] underline underline-offset-2 hover:text-[#333333]">Pravila Statcounter-a</a>']
      ]
    },
    save: 'Sačuvaj moja podešavanja', close: 'Zatvori', toggle: 'Dozvoli statističke kolačiće'
  };

  /* ---- Stored choice ---- */
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (c && c.v === VERSION && Date.now() - c.date < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }
  function write(stats) {
    var prev = read();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, stats: !!stats, date: Date.now() })); } catch (e) {}
    if (stats) loadStatcounter();
    else if (prev && prev.stats) { clearStatcounterCookies(); window.location.reload(); } // stop a script that is already running
  }

  /* ---- Statcounter ---- */
  var scLoaded = false;
  function loadStatcounter() {
    if (scLoaded) return;
    scLoaded = true;
    window.sc_project = STATCOUNTER.project;
    window.sc_invisible = 1;
    window.sc_security = STATCOUNTER.security;
    var s = document.createElement('script');
    s.src = 'https://www.statcounter.com/counter/counter.js';
    s.async = true;
    document.body.appendChild(s);
  }
  function clearStatcounterCookies() {
    var host = window.location.hostname;
    var domains = ['', host, '.' + host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(is_unique|sc_)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  /* ---- Markup ---- */
  var BTN = 'inline-flex items-center justify-center h-11 px-4 rounded-full border text-sm lg:text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D81535]/40 focus-visible:ring-offset-2';
  var SOLID = BTN + ' border-[#D81535] bg-[#D81535] text-white hover:border-[#333333] hover:bg-[#333333]';
  var OUTLINE = BTN + ' border-[#D81535] bg-white text-[#D81535] hover:border-[#333333] hover:text-[#333333]';
  var CHEVRON = '<svg class="w-3.5 h-3.5 shrink-0 text-[#333333] transition-transform duration-200 group-aria-expanded:rotate-90" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5"/></svg>';

  var banner, modal, statsToggle, lastFocus;

  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  function table(rows) {
    var html = '<div class="mt-3 overflow-x-auto rounded-xl border border-gray-100"><table class="w-full min-w-[520px] text-left text-[13px]">' +
      '<thead class="bg-gray-50 text-[#333333]"><tr>' +
      [T.cName, T.cProvider, T.cDuration, T.cPurpose].map(function (h) { return '<th scope="col" class="px-3 py-2 text-[13px] font-semibold">' + h + '</th>'; }).join('') +
      '</tr></thead><tbody class="divide-y divide-gray-100 text-gray-500">';
    rows.forEach(function (r) {
      html += '<tr>' + r.map(function (c, i) {
        return '<td class="px-3 py-2.5 align-top text-[13px]' + (i === 0 ? ' font-medium text-[#333333] [overflow-wrap:anywhere]' : '') + '">' + c + '</td>';
      }).join('') + '</tr>';
    });
    return html + '</tbody></table></div>';
  }

  function category(id, title, text, right, rows) {
    return '<div class="py-4 sm:py-5">' +
      '<div class="flex items-center justify-between gap-4">' +
        '<button type="button" class="group flex items-center gap-3 text-left" aria-expanded="false" aria-controls="cookie-' + id + '-details" data-cookie-expand>' +
          CHEVRON + '<span class="text-[15px] lg:text-base font-semibold text-[#333333]">' + title + '</span>' +
        '</button>' + right +
      '</div>' +
      '<p class="mt-2 pl-[26px] text-sm leading-relaxed text-gray-500">' + text + '</p>' +
      '<div id="cookie-' + id + '-details" class="hidden pl-[26px]">' + table(rows) + '</div>' +
    '</div>';
  }

  function buildBanner() {
    banner = el(
      '<section id="cookieBanner" role="region" aria-label="' + T.title + '" class="fixed z-[9998] inset-x-3 bottom-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[440px] rounded-2xl bg-white border border-gray-100 shadow-[0_16px_48px_-10px_rgba(17,24,39,0.30)] p-5 sm:p-6 translate-y-4 opacity-0 transition duration-300 ease-out">' +
        '<h2 class="text-base lg:text-lg font-semibold text-[#333333]">' + T.title + '</h2>' +
        '<p class="mt-2 text-sm leading-relaxed text-gray-500">' + T.text + ' <a href="' + T.policyUrl + '" class="text-sm text-[#D81535] underline underline-offset-2 hover:text-[#333333] transition-colors">' + T.policy + '</a>.</p>' +
        '<div class="mt-5 grid grid-cols-3 gap-2">' +
          '<button type="button" data-consent="settings" class="' + OUTLINE + '">' + T.customize + '</button>' +
          '<button type="button" data-consent="reject" class="' + OUTLINE + '">' + T.reject + '</button>' +
          '<button type="button" data-consent="accept" class="' + SOLID + '">' + T.accept + '</button>' +
        '</div>' +
      '</section>'
    );
    document.body.appendChild(banner);
    requestAnimationFrame(function () { banner.classList.remove('translate-y-4', 'opacity-0'); });
  }

  function buildModal() {
    var toggle =
      '<button type="button" id="cookieStats" role="switch" aria-checked="false" aria-label="' + T.toggle + '" class="group relative w-11 h-6 shrink-0 rounded-full bg-gray-300 aria-checked:bg-[#16A34A] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D81535]/40 focus-visible:ring-offset-2">' +
        '<span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 group-aria-checked:translate-x-5"></span>' +
      '</button>';

    modal = el(
      '<div id="cookieModal" class="fixed inset-0 z-[9999] hidden items-end sm:items-center justify-center p-3 sm:p-6">' +
        '<div data-consent="close" data-cookie-backdrop class="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none"></div>' +
        '<div role="dialog" aria-modal="true" aria-labelledby="cookieModalTitle" data-cookie-panel class="relative flex flex-col w-full max-w-[760px] max-h-[88vh] rounded-2xl bg-white shadow-[0_24px_64px_-12px_rgba(17,24,39,0.35)] overflow-hidden opacity-0 translate-y-6 sm:translate-y-3 sm:scale-[0.97] transition duration-300 ease-out motion-reduce:transition-none">' +

          // Header
          '<div class="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-gray-100">' +
            '<h2 id="cookieModalTitle" class="text-lg lg:text-xl font-semibold text-[#333333]">' + T.modalTitle + '</h2>' +
            '<button type="button" data-consent="close" aria-label="' + T.close + '" class="-mr-2 w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-gray-500 hover:text-[#D81535] hover:bg-gray-50 transition-colors">' +
              '<svg class="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>' +
            '</button>' +
          '</div>' +

          // Body
          '<div class="flex-1 overflow-y-auto px-5 sm:px-7 pt-5">' +
            '<p class="text-sm lg:text-[15px] leading-relaxed text-gray-500">' + T.intro1 + '</p>' +
            '<p class="mt-3 text-sm lg:text-[15px] leading-relaxed text-gray-500">' +
              '<span id="cookieIntroMore" class="line-clamp-2 text-sm lg:text-[15px] leading-relaxed text-gray-500">' + T.intro2 + '</span>' +
              '<button type="button" id="cookieIntroToggle" class="block mt-1 text-sm lg:text-[15px] font-semibold text-[#D81535] hover:text-[#333333] transition-colors">' + T.more + '</button>' +
            '</p>' +
            '<div class="mt-4 divide-y divide-gray-100 border-t border-gray-100">' +
              category('necessary', T.necessary, T.necessaryText, '<span class="text-sm font-semibold text-[#16A34A]">' + T.always + '</span>', T.rows.necessary) +
              category('stats', T.stats, T.statsText, toggle, T.rows.stats) +
            '</div>' +
          '</div>' +

          // Footer
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 px-5 sm:px-7 py-4 sm:py-5 border-t border-gray-100">' +
            '<button type="button" data-consent="reject" class="' + OUTLINE + '">' + T.reject + '</button>' +
            '<button type="button" data-consent="save" class="' + OUTLINE + '">' + T.save + '</button>' +
            '<button type="button" data-consent="accept" class="' + SOLID + '">' + T.accept + '</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    document.body.appendChild(modal);

    statsToggle = modal.querySelector('#cookieStats');
    statsToggle.addEventListener('click', function () {
      statsToggle.setAttribute('aria-checked', String(statsToggle.getAttribute('aria-checked') !== 'true'));
    });

    var more = modal.querySelector('#cookieIntroMore');
    var moreBtn = modal.querySelector('#cookieIntroToggle');
    moreBtn.addEventListener('click', function () {
      var open = more.classList.toggle('line-clamp-2') === false;
      moreBtn.textContent = open ? T.less : T.more;
    });

    Array.prototype.forEach.call(modal.querySelectorAll('[data-cookie-expand]'), function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(open));
        document.getElementById(b.getAttribute('aria-controls')).classList.toggle('hidden', !open);
      });
    });

    modal.addEventListener('keydown', trapFocus);
  }

  /* ---- Open / close ---- */
  function hideBanner() {
    if (!banner) return;
    var b = banner;
    banner = null;
    b.classList.add('translate-y-4', 'opacity-0');
    setTimeout(function () { b.remove(); }, 300);
  }

  function openModal() {
    if (!modal) buildModal();
    var c = read();
    statsToggle.setAttribute('aria-checked', String(!!(c && c.stats)));
    lastFocus = document.activeElement;
    clearTimeout(modalTimer);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    // Next frame: fade in the backdrop, slide/scale the panel into place
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { setModalVisible(true); });
    });
    modal.querySelector('[data-consent="close"][aria-label]').focus();
  }

  var modalTimer = null;
  var HIDDEN_PANEL = ['opacity-0', 'translate-y-6', 'sm:translate-y-3', 'sm:scale-[0.97]'];
  function setModalVisible(on) {
    var backdrop = modal.querySelector('[data-cookie-backdrop]');
    var panel = modal.querySelector('[data-cookie-panel]');
    backdrop.classList.toggle('opacity-0', !on);
    HIDDEN_PANEL.forEach(function (c) { panel.classList.toggle(c, !on); });
  }

  function closeModal() {
    if (!modal || modal.classList.contains('hidden')) return;
    setModalVisible(false);
    document.body.style.overflow = '';
    modalTimer = setTimeout(function () {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }, 300);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function trapFocus(e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(modal.querySelectorAll('button, a[href]'), function (n) { return n.offsetParent !== null; });
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---- Actions ---- */
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-cookie-settings]');
    if (opener) { e.preventDefault(); openModal(); return; }

    var btn = e.target.closest('[data-consent]');
    if (!btn) return;
    var action = btn.getAttribute('data-consent');

    if (action === 'settings') { openModal(); return; }
    if (action === 'close') { closeModal(); return; }

    var stats = action === 'accept' ? true
      : action === 'save' ? statsToggle.getAttribute('aria-checked') === 'true'
      : false;
    hideBanner();
    closeModal();
    write(stats);
  });

  /* ---- Start ---- */
  var consent = read();
  if (consent) {
    if (consent.stats) loadStatcounter();
  } else {
    buildBanner();
  }
})();


/* ==========================================================================
   17. Reveal animations (replaces AOS)
   [data-reveal]          fade in and rise when the element enters the viewport
   [data-reveal="zoom"]   hero video: comes into focus from a blur once it can play
   [data-reveal-delay]    delay in ms
   [data-reveal-stagger]  reveals the element's children one after another
   Styles live in style.css. The page head adds .hs-reveal-on to <html>; if this
   script never runs, a 3 s fallback in the head shows everything.
   ========================================================================== */

(function () {
  var root = document.documentElement;
  clearTimeout(window.hsRevealFallback);
  if (!root.classList.contains('hs-reveal-on')) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.remove('hs-reveal-on');
    return;
  }

  var STEP = 90;       // ms between staggered children
  var DURATION = 900;  // must match style.css
  var ZOOM = 2400;

  function finish(el, delay, duration) {
    // Drop the reveal styles afterwards so the element's own transitions (hover etc.) work again
    setTimeout(function () { el.classList.add('reveal-done'); }, delay + duration + 50);
  }

  function reveal(el) {
    var base = parseInt(el.getAttribute('data-reveal-delay'), 10) || 0;
    if (el.hasAttribute('data-reveal-stagger')) {
      Array.prototype.forEach.call(el.children, function (child, i) {
        var d = base + i * STEP;
        child.style.setProperty('--reveal-delay', d + 'ms');
        finish(child, d, DURATION);
      });
    } else {
      el.style.setProperty('--reveal-delay', base + 'ms');
      finish(el, base, el.getAttribute('data-reveal') === 'zoom' ? ZOOM : DURATION);
    }
    el.classList.add('is-revealed');
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  // Hero video: the blurred poster shows at once; bring it into focus as soon as the video plays
  function revealWhenReady(video) {
    var done = false;
    function go() {
      if (done) return;
      done = true;
      requestAnimationFrame(function () { reveal(video); });
    }
    if (video.readyState >= 2) { go(); return; }
    video.addEventListener('playing', go, { once: true });
    video.addEventListener('loadeddata', go, { once: true });
    setTimeout(go, 1200); // slow network: focus the poster anyway
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-reveal], [data-reveal-stagger]'), function (el) {
    if (el.tagName === 'VIDEO' && el.getAttribute('data-reveal') === 'zoom') { revealWhenReady(el); return; }
    // Already on screen at load (e.g. the hero's logo slider sitting low in the first screen): reveal now,
    // otherwise the observer's bottom margin would hold it back until the first scroll
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) { reveal(el); return; }
    observer.observe(el);
  });
})();


/* ==========================================================================
   18. Global functions called from inline HTML
   These must stay global (onclick="..." / onsubmit="..." in the markup).
   ========================================================================== */

/* ---- Old mobile submenu toggle (legacy headers) ---- */
function toggleMenu(event) {
  event.preventDefault();
  var li = event.target.closest('li');
  var submenu = li ? li.querySelector('ul') : null;
  var icon = event.target;
  if (!submenu) return;

  if (submenu.classList.contains('hidden')) {
    submenu.classList.remove('hidden');
    submenu.style.maxHeight = submenu.scrollHeight + 'px';
    icon.classList.add('flip');
  } else {
    submenu.style.maxHeight = '0';
    icon.classList.remove('flip');
    setTimeout(function () { submenu.classList.add('hidden'); }, 300);
  }
}

/* ---- Share buttons (article pages) ---- */
function openShare(url) {
  window.open(url, '_blank', 'noopener');
}

function shareLinkedin() {
  openShare('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(window.location.href));
}

function shareFacebook() {
  openShare('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(window.location.href));
}

function shareViber() {
  openShare('viber://forward?text=' + encodeURIComponent(window.location.href));
}

function shareWhatsapp() {
  openShare('https://api.whatsapp.com/send?text=' + encodeURIComponent(window.location.href));
}

/* ---- FAQ accordion (old Resursi / pomoc page) ---- */
function toggleAccordion(index) {
  var contents = document.querySelectorAll('.accordion-content');
  var icons = document.querySelectorAll('.fa-plus');
  var buttons = document.querySelectorAll('.accordion-button');
  if (!contents[index]) return;

  contents.forEach(function (content, i) {
    if (i === index) return;
    content.classList.add('max-h-0');
    content.classList.remove('max-h-[1000px]');
    if (icons[i]) icons[i].classList.remove('rotate-45');
    if (buttons[i]) buttons[i].classList.remove('text-white');
  });

  contents[index].classList.toggle('max-h-0');
  contents[index].classList.toggle('max-h-[1000px]');
  if (icons[index]) icons[index].classList.toggle('rotate-45');
  if (buttons[index]) buttons[index].classList.toggle('text-white');
}

/* ---- Login form: show / hide password ---- */
function togglePassword() {
  var passwordInput = HS.byId('password');
  var eyeIcon = HS.byId('eyeIcon');
  if (!passwordInput) return;

  var show = passwordInput.type === 'password';
  passwordInput.type = show ? 'text' : 'password';
  if (eyeIcon) eyeIcon.classList.replace(show ? 'fa-eye-slash' : 'fa-eye', show ? 'fa-eye' : 'fa-eye-slash');
}


/* ==========================================================================
   19. Image preloading for sliders, filters and scroll stories
   Images inside [data-preload-images] keep loading="lazy", so they do not
   slow down the first paint. As soon as the component comes within ~800px
   of the viewport, all of its images are requested at once. Slides that are
   still off-screen, cards hidden by a filter and stacked images are then
   already loaded when they appear, so nothing pops in after a transition.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var groups = document.querySelectorAll('[data-preload-images]');
  if (!groups.length) return;

  function preload(group) {
    group.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      img.loading = 'eager';
    });
  }

  // Older browsers without IntersectionObserver: load everything right away
  if (!('IntersectionObserver' in window)) {
    groups.forEach(preload);
    return;
  }

  var observer = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        preload(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { rootMargin: '800px 0px' });

  groups.forEach(function (group) { observer.observe(group); });
});


/* ==========================================================================
   20. Portal login demo ([data-portal-demo]: home page card, Usluge mega menu, portal guide)
   Zooms into the login form, signs in with ID + password, then with a one-time
   e-mail code, zooms back out to the opening frame and starts again.
   Runs only while visible; with reduced motion the static first frame stays.
   ========================================================================== */

(function () {
  var demos = document.querySelectorAll('[data-portal-demo]');
  if (!demos.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(demos, function (root) {
    var fit = root.querySelector('.pd-fit');
    // data-fit="contain" (mega menu): the whole frame fits the box, centred
    var contain = root.getAttribute('data-fit') === 'contain';
    var resize = function () {
      if (!contain) { fit.style.transform = 'scale(' + (root.clientWidth / 1267) + ')'; return; }
      var w = root.clientWidth, h = root.clientHeight, s = Math.min(w / 1267, h / 1080);
      var ox = (w - 1267 * s) / 2, oy = (h - 1080 * s) / 2;
      fit.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + s + ')';
    };
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);
    // data-static: a still frame of the demo (portal guide steps), sized but not animated
    if (reduce || root.hasAttribute('data-static') || !('IntersectionObserver' in window)) return;

    var q = function (s) { return root.querySelector(s); };
    var qa = function (s) { return root.querySelectorAll(s); };
    var cursor = q('.pd-cursor');
    var tabs = qa('.pd-tab');
    var forms = qa('.pd-form');
    var f1 = forms[0], f2 = forms[1];
    var data = {
      id: root.getAttribute('data-id'),
      password: root.getAttribute('data-password'),
      email: root.getAttribute('data-email'),
      code: root.getAttribute('data-code')
    };
    var dy = parseInt(root.getAttribute('data-offset-y'), 10) || 0;
    var timers = [];
    var running = false;

    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; running = false; }
    function move(x, y) { cursor.style.transform = 'translate(' + x + 'px,' + (y === 760 ? y : y + dy) + 'px)'; }
    function press(el) {
      cursor.classList.remove('is-click'); void cursor.getBoundingClientRect(); cursor.classList.add('is-click');
      el.classList.add('is-pressed');
      setTimeout(function () { el.classList.remove('is-pressed'); }, 160);
    }
    function focus(el) {
      Array.prototype.forEach.call(qa('.pd-input.is-focus'), function (e) { e.classList.remove('is-focus'); });
      if (el) el.classList.add('is-focus');
    }
    function type(el, text, start, speed) {
      var v = el.querySelector('.pd-value');
      for (var i = 1; i <= text.length; i++) {
        (function (n) {
          at(start + n * speed, function () { v.textContent = text.slice(0, n); el.classList.add('is-filled'); });
        })(i);
      }
      return start + text.length * speed;
    }
    function setTab(i) {
      Array.prototype.forEach.call(tabs, function (t, k) { t.classList.toggle('is-active', k === i); });
      Array.prototype.forEach.call(forms, function (f, k) { f.classList.toggle('is-active', k === i); });
    }
    function clearForms() {
      Array.prototype.forEach.call(qa('.pd-value, .pd-code'), function (v) { v.textContent = ''; });
      Array.prototype.forEach.call(qa('.is-filled, .is-focus, .is-loading, .is-done, .is-sent, .is-checked'), function (e) {
        e.classList.remove('is-filled', 'is-focus', 'is-loading', 'is-done', 'is-sent', 'is-checked');
      });
    }
    function remember(form, t) {
      var box = form.querySelector('.pd-check');
      at(t, function () { move(423, 714); });
      at(t + 550, function () { press(box); box.classList.add('is-checked'); focus(null); });
      at(t + 850, function () { move(748, 714); });
      return t + 1450;
    }
    function signIn(btn, t) {
      at(t, function () { press(btn); btn.classList.add('is-loading'); focus(null); });
      at(t + 700, function () { btn.classList.remove('is-loading'); btn.classList.add('is-done'); });
      return t + 700;
    }

    function cycle() {
      running = true;
      var t = 50;
      at(t, function () { root.classList.add('is-zoomed'); });

      // 1. ID and password
      var id = f1.querySelector('[data-field="id"]');
      var pw = f1.querySelector('[data-field="password"]');
      var b1 = f1.querySelector('[data-btn="login"]');
      t += 1300;
      at(t, function () { cursor.classList.add('is-on'); move(564, 548); });
      t += 650;
      at(t, function () { press(id); focus(id); });
      t = type(id, data.id, t + 150, 60);
      t += 250;
      at(t, function () { move(564, 642); });
      at(t + 550, function () { press(pw); focus(pw); });
      t = type(pw, data.password, t + 700, 70);
      t = signIn(b1, remember(f1, t + 250)) + 900;

      // 2. One-time code by e-mail
      var em = f2.querySelector('[data-field="email"]');
      var send = f2.querySelector('[data-btn="send"]');
      var b2 = f2.querySelector('[data-btn="login"]');
      var codes = f2.querySelectorAll('.pd-code');
      at(t, function () { move(745, 437); });
      t += 600;
      at(t, function () { press(tabs[1]); setTab(1); });
      t += 500;
      at(t, function () { move(530, 548); });
      at(t + 550, function () { press(em); focus(em); });
      t = type(em, data.email, t + 700, 55);
      t += 250;
      at(t, function () { move(788, 548); });
      at(t + 600, function () { press(send); send.classList.add('is-sent'); focus(null); });
      t += 1000;
      Array.prototype.forEach.call(codes, function (c, k) {
        at(t + k * 130, function () { c.textContent = data.code.charAt(k); c.classList.add('is-filled'); });
      });
      t += codes.length * 130 + 300;
      t = signIn(b2, remember(f2, t)) + 900;

      // 3. Back to the opening frame
      at(t, function () { cursor.classList.remove('is-on'); move(980, 760); root.classList.remove('is-zoomed'); });
      at(t + 450, function () { clearForms(); setTab(0); });
      t += 1300 + 600;
      at(t, function () { timers = []; cycle(); });
    }

    function reset() { stop(); clearForms(); setTab(0); root.classList.remove('is-zoomed'); cursor.classList.remove('is-on'); move(980, 760); }

    // Inside a mega menu: run only while the menu is open
    var menu = root.closest('.hoverElement');
    if (menu) {
      var start = function () { if (!running) cycle(); };
      menu.addEventListener('mouseenter', start);
      menu.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) start(); });
      menu.addEventListener('mouseleave', function () { if (running && !menu.querySelector(':focus-visible')) reset(); });
      menu.addEventListener('focusout', function (e) { if (running && !menu.contains(e.relatedTarget) && !menu.matches(':hover')) reset(); });
      return;
    }

    // data-loop="continuous": start the first time the card is seen, then keep looping
    var continuous = root.getAttribute('data-loop') === 'continuous';
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !running) {
          cycle();
          if (continuous) io.disconnect();
        } else if (!entry.isIntersecting && running && !continuous) {
          reset();
        }
      });
    }, { threshold: 0.15 });
    io.observe(root);
  });
})();


/* ==========================================================================
   21. Build demo ([data-build-demo]: home page, "Pretvaramo ideje u stvarnost")
   Builds a site in four steps: wireframe, design, code, launch. Then fades
   out and starts again. Runs only while visible; with reduced motion the
   finished, launched frame stays.
   ========================================================================== */

(function () {
  var demos = document.querySelectorAll('[data-build-demo]');
  if (!demos.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1200, H = 860;

  Array.prototype.forEach.call(demos, function (root) {
    var fit = root.querySelector('.bd-fit');
    var resize = function () {
      var w = root.clientWidth, h = root.clientHeight, s = Math.min(w / W, h / H);
      fit.style.transform = 'translate(' + (w - W * s) / 2 + 'px,' + (h - H * s) / 2 + 'px) scale(' + s + ')';
    };
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(root);
    else window.addEventListener('resize', resize);

    var steps = root.querySelectorAll('.bd-steps li');
    var pre = root.querySelector('.bd-pre');
    var src = root.querySelector('.bd-src');
    var lines = src ? Array.prototype.slice.call(src.content.children) : [];
    function setStep(n) {
      Array.prototype.forEach.call(steps, function (li, i) {
        li.classList.toggle('is-done', i < n - 1);
        li.classList.toggle('is-active', i === n - 1);
      });
    }

    if (reduce || !('IntersectionObserver' in window)) {
      root.classList.add('is-wire', 'is-design', 'is-live');
      setStep(4);
      return;
    }

    var timers = [];
    var running = false;
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; running = false; }
    function clear() {
      root.classList.add('is-reset');
      root.classList.remove('is-wire', 'is-design', 'is-code', 'is-live', 'is-out');
      pre.innerHTML = '';
      setStep(0);
      void root.offsetWidth;
      requestAnimationFrame(function () { root.classList.remove('is-reset'); });
    }

    function cycle() {
      running = true;
      var t = 150;
      at(t, function () { root.classList.add('is-wire'); setStep(1); });
      t += 2600;
      at(t, function () { root.classList.add('is-design'); setStep(2); });
      t += 2800;
      at(t, function () { root.classList.add('is-code'); setStep(3); });
      lines.forEach(function (line, i) {
        at(t + 600 + i * 330, function () { pre.appendChild(line.cloneNode(true)); });
      });
      t += 600 + lines.length * 330 + 1000;
      at(t, function () { root.classList.remove('is-code'); root.classList.add('is-live'); setStep(4); });
      t += 3800;
      at(t, function () { root.classList.add('is-out'); });
      t += 600;
      at(t, clear);
      t += 400;
      at(t, function () { timers = []; cycle(); });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !running) cycle();
        else if (!entry.isIntersecting && running) { stop(); clear(); }
      });
    }, { threshold: 0.15 });
    io.observe(root);
  });
})();


/* ==========================================================================
   22. Hero background ([data-hero-bg]: full-height heroes on the home, about and service
   pages, SR and EN, until the brand video is ready)
   A night-side planet seen from orbit at sunrise, drawn with one WebGL fragment
   shader (no library): the surface has continents, drifting clouds and city
   lights, the red atmosphere lights up as the sun rises over the horizon, and the
   sky has a slowly flowing nebula, three layers of twinkling stars and an
   occasional shooting star. The camera drifts slowly and follows the pointer
   (parallax). About 30 fps, paused when the hero is off screen or the tab is
   hidden; with reduced motion a single still frame is drawn. The render size is
   capped so large and mobile screens stay light. Without WebGL the canvas keeps
   its CSS gradient (style.css, .hero-bg).
   ========================================================================== */

(function () {
  var canvas = document.querySelector('[data-hero-bg]');
  if (!canvas) return;
  var gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 r;uniform float t;uniform float u;uniform vec2 m;uniform float k;uniform float s;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}',
    'float fb3(vec2 p){float v=0.,a=.5;for(int k=0;k<3;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}',
    // one star layer: sc = density, th = rarity, k = seed
    'float stars(vec2 p,float sc,float th,float k){',
    '  vec2 g=p*sc+k;vec2 id=floor(g);float s=h(id);',
    '  vec2 o=vec2(h(id+3.1),h(id+7.7))-.5;',
    '  float d=length(fract(g)-.5-o*.6);',
    '  float tw=.6+.4*sin(t*(.8+2.*h(id+1.9))+s*60.);',
    '  return step(th,s)*smoothstep(.12+.1*h(id+5.3),0.,d)*tw;}',
    'void main(){',
    '  vec2 p=(gl_FragCoord.xy-.5*r)/r.y;',
    '  float asp=r.x/r.y;',
    '  float e=smoothstep(0.,1.,clamp(u/5.,0.,1.));',    // sunrise intro, 0 -> 1 over 5 s
    '  vec2 cam=vec2(sin(t*.07),cos(t*.053))*.012+m*.02;', // slow drift + pointer parallax
    '  vec2 pp=p+cam;',
    '  vec2 c=vec2(mix(min(.3*asp,.5),0.,k),mix(-3.8,-4.22-.12*(1.-min(asp,1.)),k));', // planet centre below the frame (k = 1: centred layout, horizon between the buttons and the logos)
    '  float R=4.,US=13.,a0=0.;',
    '  float ls=smoothstep(.7,1.3,asp);',
    '  if(s>.5){',
    '    c=mix(vec2(.22,.6),vec2(asp*.5-.02+max(0.,1.75-asp)*.3,-.36),ls);R=mix(.42,.8,ls);US=3.4;a0=mix(-1.9,-.8,ls);',
    '  }',
    '  vec2 q=pp-c;float len=length(q);float d=len-R;vec2 nr=q/len;',
    '  float a=a0+mix(-.2,.03,e)+.05*sin(t*.045)*e;',      // the sun rises, then drifts along the horizon
    '  vec2 L=vec2(sin(a),cos(a));',
    '  vec3 L3=normalize(vec3(L*.42,-1.));',                // the sun is behind the planet
    '  float face=dot(nr,L);',
    '  float lit=smoothstep(-.35,1.,face);',
    '  vec3 red=vec3(.85,.08,.21),hot=vec3(1.,.36,.43),wht=vec3(1.,.87,.89);',
    '  vec3 col=vec3(.010,.010,.014);',
    '  if(d>0.){',
    // sky: nebula, stars, shooting star, atmosphere
    '    vec2 np=(p+cam*.3)*1.7+vec2(t*.004,0.);',
    '    float w=fb3(np*1.2+vec2(0.,t*.012));',
    '    float nb=fbm(np+w*1.6-vec2(t*.009,t*.004));',
    '    float side=s>.5?mix(.2+.8*smoothstep(-.05,.35,p.y),.15+.85*smoothstep(-.35*asp,.15*asp,p.x),ls):mix(.25+.75*smoothstep(-.1,.7,p.x/max(asp*.5,.5)-p.y*.4),.35+.65*smoothstep(.08,.45,abs(p.x)/max(asp,1.)),k);', // keep the text area calmer
    '    float gs=s>.5?.8/R:1.;',
    '    float hz=exp(-d*2.2*gs);',
    '    col+=mix(vec3(.16,.012,.04),vec3(.5,.05,.12),nb)*smoothstep(.42,.9,nb)*(.3+.6*hz*lit)*side;',
    '    col+=vec3(.03,.02,.05)*smoothstep(.5,.95,w)*side;',
    '    float sf=smoothstep(0.,.25,d);',
    '    col+=vec3(.75,.78,.9)*stars(p+cam*.1,70.,.982,0.)*.55*sf;',
    '    col+=vec3(.9,.9,1.)*stars(p+cam*.22,130.,.986,11.)*.7*sf;',
    '    col+=vec3(1.,.9,.92)*stars(p+cam*.4,230.,.991,23.)*.9*sf;',
    '    float P=9.,kk=floor(t/P),ph=fract(t/P)/.1;',       // a shooting star every 9 s, lasting 0.9 s
    '    if(ph<1.){',
    '      vec2 s0=vec2(mix(-.05,.48,h(vec2(kk,3.7)))*asp,mix(.3,.48,h(vec2(kk,9.1))));',
    '      vec2 dr=normalize(vec2(-1.,-.42-.25*h(vec2(kk,5.3))));',
    '      vec2 hd=s0+dr*ph*.55;',
    '      vec2 v=p-hd;float al=dot(v,-dr);float pe=length(v+dr*al);',
    '      float tl=smoothstep(.22,0.,al)*step(0.,al)+smoothstep(.006,0.,length(v));',
    '      col+=wht*exp(-pe*600.)*tl*sin(ph*3.1416)*1.2*sf;',
    '    }',
    '    float sh=.85+.3*fb3(vec2(atan(q.y,q.x)*18.,t*.05)+pp*3.);',
    '    float gw=(exp(-d*5.*gs)*.55+exp(-d*24.*gs)*.9)*lit*sh*(.25+.75*e);',
    '    col+=red*gw+hot*gw*gw*.6;',
    '  }else{',
    // planet: surface, clouds, city lights, limb
    '    float z=sqrt(max(R*R-len*len,0.));',
    '    vec3 N=vec3(q,z)/R;',
    '    vec2 uv=vec2(atan(N.x,N.y)+t*.0025,atan(N.z,N.y))*US;',
    '    float ld=fbm(uv*1.1+3.);',
    '    float land=smoothstep(.5,.56,ld);',
    '    float det=fb3(uv*6.);',
    '    vec3 alb=mix(vec3(.015,.02,.03),vec3(.06,.05,.05)*(.6+.8*det),land);',
    '    float cl=smoothstep(.5,.78,fbm(uv*1.6+vec2(t*.006,0.)+ld*.8));',
    '    float nl=dot(N,L3);',
    '    float dif=clamp(nl*3.5,0.,1.);',
    '    float term=smoothstep(-.04,.06,nl);',
    '    vec3 day=alb*dif*2.6+vec3(.92,.82,.84)*cl*dif*1.05;',
    '    day+=red*.25*term*(1.-term)*4.*(1.-cl*.5);',       // red scattering along the terminator
    '    vec2 cg=uv*40.;vec2 cid=floor(cg);',
    '    float ct=step(.8,h(cid))*smoothstep(.36,0.,length(fract(cg)-.5-(vec2(h(cid+2.),h(cid+5.))-.5)*.3));',
    '    float city=ct*land*(1.-cl*.8)*(1.-term)*smoothstep(.5,.66,fb3(uv*2.2+7.))*smoothstep(.06,.22,N.z);',
    '    vec3 night=vec3(1.,.5,.36)*city*(.75+.25*sin(t*2.+h(cid)*50.))*2.2;',
    '    col=mix(night,day,term)+vec3(.004,.004,.006);',
    '    col+=red*pow(1.-N.z,5.)*lit*.55*(.3+.7*e);',      // atmosphere seen through the limb
    '    col*=.55+.45*e;',
    '  }',
    '  vec2 fd=pp-(c+L*R);',                             // glare where the sun meets the horizon
    '  float rim=exp(-abs(d)*210.)*(.25+1.5*pow(max(face,0.),3.))*(.2+.8*e);',
    '  col+=mix(hot,wht,exp(-length(fd)*5.))*rim;',
    '  float sun=e*smoothstep(-.12,.03,a-a0);',
    '  col+=(wht*exp(-length(fd)*9.)*.45+hot*exp(-length(fd)*3.)*.18)*sun;',
    '  col+=hot*exp(-abs(fd.y)*70.)*exp(-abs(fd.x)*1.2)*.22*sun;',
    '  col*=1.-.35*dot(p*vec2(.6,1.),p*vec2(.6,1.));',
    '  col*=smoothstep(0.,1.2,u)*.6+.4;',               // fade in from dark
    '  col+=(h(gl_FragCoord.xy+fract(t))-.5)*.015;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  var vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  // One triangle that covers the whole canvas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'),
      uU = gl.getUniformLocation(prog, 'u'), uM = gl.getUniformLocation(prog, 'm'),
      uK = gl.getUniformLocation(prog, 'k'), uS = gl.getUniformLocation(prog, 's');
  // data-hero-bg="center": composition for a centred hero layout
  var centred = canvas.getAttribute('data-hero-bg') === 'center' ? 1 : 0;
  // data-hero-bg="side": the whole planet on the right (top on portrait screens), dark space behind the text
  var side = canvas.getAttribute('data-hero-bg') === 'side' ? 1 : 0;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last = 0, raf = 0, visible = true;
  var time = 20, intro = reduce ? 10 : 0;
  var mx = 0, my = 0, tx = 0, ty = 0;

  // Render size: device pixels up to 1.25x, capped at about 1.6 MP (0.7 MP on small screens)
  function size() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    var cap = (w < 768 ? 0.7e6 : 1.6e6);
    var s = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(cap / Math.max(1, w * h)));
    canvas.width = Math.max(1, Math.round(w * s));
    canvas.height = Math.max(1, Math.round(h * s));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function draw() {
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, time);
    gl.uniform1f(uU, intro);
    gl.uniform2f(uM, mx, my);
    gl.uniform1f(uK, centred);
    gl.uniform1f(uS, side);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last >= 33) {
      var dt = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      time += dt;
      intro += dt;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      draw();
    }
    raf = requestAnimationFrame(frame);
  }
  function play() {
    if (!reduce && !raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); }
  }

  size();
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(function () { size(); draw(); }).observe(canvas);
  else window.addEventListener('resize', function () { size(); draw(); });
  if (reduce) return;

  // Pointer parallax (mouse only; touch screens keep the slow drift)
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = -((e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      play();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', play);
  play();
})();

/* ==========================================================================
   23. Thank-you page after a newsletter signup
   Newsletter forms redirect to the thank-you page with ?newsletter=1; elements
   with data-newsletter-text then show the signup text instead of the message text.
   ========================================================================== */

(function () {
  if (!/[?&]newsletter=1(&|$)/.test(window.location.search)) return;
  Array.prototype.forEach.call(document.querySelectorAll('[data-newsletter-text]'), function (el) {
    el.textContent = el.getAttribute('data-newsletter-text');
  });
})();
