"use strict";

(function () {
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initRevealOnScroll() {
    var elements = document.querySelectorAll(".reveal-on-scroll");
    if (!elements.length) {
      return;
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  function getSpeed(el, fallback) {
    var value =
      el.getAttribute("data-parallax-hero") ||
      el.getAttribute("data-parallax-img") ||
      el.getAttribute("data-parallax");
    var speed = value ? parseFloat(value) : fallback;
    return isNaN(speed) ? fallback : speed;
  }

  function getSectionScrollOffset(section, scrollY) {
    var top = section.getBoundingClientRect().top + scrollY;
    var height = section.offsetHeight || 1;
    var offset = scrollY - top;
    return Math.max(0, Math.min(offset, height));
  }

  function initHeroParallax(bindUpdate) {
    var heroRoot = document.getElementById("explore-hero-root");
    if (!heroRoot) {
      return;
    }

    function attach() {
      var section = heroRoot.querySelector(
        ".explore-hero-banner, .explore-hero-ref, .explore-hero-section"
      );
      var img = heroRoot.querySelector(
        ".explore-hero-banner__img, .explore-hero-ref__img, .explore-hero-parallax-img"
      );
      if (!section || !img) {
        return false;
      }

      var speed = getSpeed(img, 0.45);

      bindUpdate(function (scrollY) {
        var offset = getSectionScrollOffset(section, scrollY);
        var y = offset * speed;
        if (img.classList.contains("explore-hero-banner__img")) {
          img.style.transform = "translate3d(0, " + y + "px, 0) scale(1.03)";
        } else {
          img.style.transform = "translate(-50%, " + y + "px)";
        }
      });

      return true;
    }

    if (attach()) {
      return;
    }

    var observer = new MutationObserver(function () {
      if (attach()) {
        observer.disconnect();
      }
    });
    observer.observe(heroRoot, { childList: true, subtree: true });
  }

  function initParallax() {
    if (prefersReducedMotion) {
      return;
    }

    var updaters = [];

    initHeroParallax(function (register) {
      updaters.push(register);
    });

    document.querySelectorAll("[data-parallax]").forEach(function (el) {
      var speed = getSpeed(el, 0.04);
      var section = el.closest(".parallax-section") || el.parentElement;

      updaters.push(function (scrollY) {
        if (!section) {
          return;
        }
        var rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
          return;
        }
        var offset = getSectionScrollOffset(section, scrollY);
        el.style.transform = "translate3d(0, " + offset * speed + "px, 0)";
      });
    });

    document.querySelectorAll("[data-parallax-img]").forEach(function (img) {
      var speed = getSpeed(img, 0.12);
      var block = img.closest(".explore-card, .explore-why__frame, .explore-services__visual") || img.parentElement;

      updaters.push(function (scrollY) {
        if (!block) {
          return;
        }
        var rect = block.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > window.innerHeight + 80) {
          return;
        }
        var center = rect.top + rect.height / 2;
        var viewCenter = window.innerHeight / 2;
        var delta = (viewCenter - center) * speed * 0.15;
        img.style.transform = "translate3d(0, " + delta + "px, 0)";
      });
    });

    document.querySelectorAll(".parallax-section").forEach(function (section) {
      var content = section.querySelector(".explore-services__inner, .explore-cta__content, .explore-why__inner");
      if (!content || content.dataset.parallaxBound) {
        return;
      }
      content.dataset.parallaxBound = "true";

      updaters.push(function (scrollY) {
        var rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
          return;
        }
        var offset = getSectionScrollOffset(section, scrollY);
        content.style.transform = "translate3d(0, " + offset * -0.03 + "px, 0)";
      });
    });

    if (!updaters.length) {
      return;
    }

    var ticking = false;

    function updateParallax() {
      var scrollY = window.scrollY;
      updaters.forEach(function (fn) {
        fn(scrollY);
      });
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateParallax, { passive: true });
    updateParallax();
  }

  function iconSvg(type) {
    if (type === "wishlist") {
      return '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="18" height="18"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';
    }
    return '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="18" height="18"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';
  }

  function productDetailUrl(productId) {
    return "./product.html?id=" + encodeURIComponent(productId);
  }

  function initProductCards() {
    if (typeof Store === "undefined") {
      return;
    }

    document.querySelectorAll(".explore-card[data-product-id]").forEach(function (card) {
      var id = card.getAttribute("data-product-id");
      var product = Store.getProduct(id);
      if (!product) {
        return;
      }

      var media = card.querySelector(".explore-card__media");
      if (media && !card.querySelector(".explore-card__toolbar")) {
        var toolbar = document.createElement("div");
        toolbar.className = "explore-card__toolbar";
        toolbar.innerHTML =
          '<button type="button" class="explore-card__action" data-action="wishlist" aria-label="Add to wishlist">' +
          iconSvg("wishlist") +
          '</button><button type="button" class="explore-card__action" data-action="compare" aria-label="Add to compare">' +
          iconSvg("compare") +
          "</button>";
        media.appendChild(toolbar);

        var rating = document.createElement("p");
        rating.className = "explore-card__rating";
        rating.textContent = "★ " + product.rating + " (" + formatReviews(product.reviewCount) + ")";
        media.appendChild(rating);
      }

      var body = card.querySelector(".explore-card__body");
      if (body) {
        body.className = "explore-card__body";
        body.innerHTML =
          '<div class="explore-card__info">' +
          '<span class="explore-card__label">' +
          (product.badge || "Featured") +
          "</span>" +
          '<h4 class="explore-card__title">' +
          product.name +
          "</h4>" +
          "</div>" +
          '<div class="explore-card__cta">' +
          '<a class="explore-discover-btn" href="' +
          productDetailUrl(id) +
          '">Discover</a>' +
          "</div>";
        body.style.pointerEvents = "none";
      }

      card.querySelectorAll("[data-action]").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var action = btn.getAttribute("data-action");
          if (action === "wishlist") {
            Store.wishlist.toggle(id);
            if (Store.toast) {
              Store.toast.show(
                Store.wishlist.has(id) ? "Added to wishlist" : "Removed from wishlist",
                "info"
              );
            }
          } else if (action === "compare") {
            btn.classList.toggle("is-active");
          }
        });
      });
    });
  }

  function formatReviews(n) {
    if (n >= 1000) {
      return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    }
    return String(n);
  }

  function init() {
    initRevealOnScroll();
    initParallax();
    initProductCards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
