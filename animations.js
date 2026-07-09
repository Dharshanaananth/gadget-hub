/* ================================================
   Gadget Hub GADGETS — Scroll-Reveal & Micro-Animations
   ================================================ */
(function () {
  'use strict';

  /* Scroll reveal using IntersectionObserver */
  function initScrollReveal() {
    var elements = document.querySelectorAll(
      '.reveal-on-scroll, .ec-pdp, .ec-auth-card'
    );
    if (!elements.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    elements.forEach(function (el) { io.observe(el); });
  }

  /* Subtle page fade-in on load only */
  function initPageTransition() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.25s ease';
    requestAnimationFrame(function () {
      document.body.style.opacity = '1';
    });
  }

  /* Stagger children inside grid/list containers */
  function initStaggerChildren() {
    var parents = document.querySelectorAll(
      '.explore-cards__grid, .categories-grid, .ec-wl-grid, .ec-related-grid'
    );
    parents.forEach(function (parent) {
      var children = parent.querySelectorAll(':scope > *');
      children.forEach(function (child, idx) {
        child.style.animationDelay = (idx * 0.07) + 's';
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initPageTransition();
      initScrollReveal();
      initStaggerChildren();
    });
  } else {
    initPageTransition();
    initScrollReveal();
    initStaggerChildren();
  }
})();
