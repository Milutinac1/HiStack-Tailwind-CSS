/*!
 * HiStack Theme - Counter-up
 * Version:     2.0.0
 * Description: Animated counters for elements with [data-target].
 * License:     Proprietary. Copyright (c) 2025-2026 HiStack. All rights reserved.
 */
(function () {
  var counters = document.querySelectorAll('[data-target]');
  if (!counters.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var DURATION = 2000;

  function parts(el) {
    return {
      target: parseInt(el.getAttribute('data-target'), 10) || 0,
      prefix: el.getAttribute('data-prefix') || '',
      suffix: el.getAttribute('data-suffix') || ''
    };
  }

  function animateCounter(el) {
    var p = parts(el);
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / DURATION, 1);
      el.textContent = p.prefix + Math.round(p.target * progress) + p.suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  Array.prototype.forEach.call(counters, function (el) {
    var p = parts(el);
    el.textContent = p.prefix + '0' + p.suffix; // start value for the animation
    observer.observe(el);
  });
})();