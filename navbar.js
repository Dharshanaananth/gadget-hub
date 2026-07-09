(function () {
  var NAVBAR_PARTIAL = '../partials/navbar.html';

  function getPageKey() {
    var file = window.location.pathname.split('/').pop() || 'home.html';
    if (file === 'home.html' || file === 'index.html') {
      return 'explore';
    }
    if (file === 'categories.html') {
      return 'categories';
    }
    if (file === 'contact.html') {
      return 'contact';
    }
    if (file === 'project-info.html') {
      return 'project';
    }
    if (file === 'products_1.html') {
      return 'smartphones';
    }
    if (file === 'products_2.html') {
      return 'smart-chairs';
    }
    if (file === 'products_3.html') {
      return 'smart-mirrors';
    }
    if (file === 'product.html') {
      return 'explore';
    }
    if (file === 'coming-soon.html') {
      return 'categories';
    }
    return '';
  }

  function getPageSection() {
    var pageKey = getPageKey();
    if (pageKey === 'explore') {
      return 'explore';
    }
    if (pageKey === 'categories') {
      return 'categories';
    }
    if (pageKey === 'contact') {
      return 'contact';
    }
    if (pageKey === 'project') {
      return 'explore';
    }
    if (
      pageKey === 'smartphones' ||
      pageKey === 'smart-chairs' ||
      pageKey === 'smart-mirrors'
    ) {
      return 'products';
    }
    return '';
  }

  function applyPageVisibility(navbar) {
    var section = getPageSection();
    if (!section) {
      return;
    }

    navbar.classList.add('gh-navbar--' + section);
    navbar.classList.add('gh-navbar--no-search');
  }

  function setNavbarOffset(navbar) {
    var height = navbar.offsetHeight;
    document.documentElement.style.setProperty('--gh-navbar-height', height + 'px');
  }

  function markActiveNav(navbar) {
    var pageKey = getPageKey();
    if (!pageKey) {
      return;
    }

    navbar.querySelectorAll('[data-nav]').forEach(function (node) {
      if (node.getAttribute('data-nav') === pageKey) {
        node.classList.add('is-active');
      }
    });

    if (
      pageKey === 'smartphones' ||
      pageKey === 'smart-chairs' ||
      pageKey === 'smart-mirrors'
    ) {
      var productsTrigger = navbar.querySelector('[data-nav="products"]');
      if (productsTrigger) {
        productsTrigger.classList.add('is-active');
      }
      var categoriesTrigger = navbar.querySelector('[data-nav="all-categories"]');
      if (categoriesTrigger) {
        categoriesTrigger.classList.add('is-active');
      }
      var activeProductLink = navbar.querySelector('[data-nav="' + pageKey + '"]');
      if (activeProductLink && activeProductLink.classList.contains('gh-nav-dropdown__product')) {
        activeProductLink.classList.add('is-active');
        activeProductLink.setAttribute('aria-current', 'page');
      }
    }

    if (pageKey === 'categories') {
      var allCategoriesTrigger = navbar.querySelector('[data-nav="all-categories"]');
      if (allCategoriesTrigger) {
        allCategoriesTrigger.classList.add('is-active');
      }
    }
  }

  function setSelectMenuOffset(dropdown) {
    var trigger = dropdown.querySelector('.button');
    if (!trigger) {
      return;
    }
    var height = trigger.offsetHeight;
    dropdown.style.setProperty('--t', height + 'px');
  }

  function setSelectMenuOpen(dropdown, open) {
    var trigger = dropdown.querySelector(
      '.gh-nav-dropdown__trigger, .gh-categories-dropdown__trigger'
    );
    var tilt = dropdown.getAttribute('data-select-tilt') || 'down';

    dropdown.classList.remove('tilt-up', 'tilt-down');
    if (open) {
      dropdown.classList.add('open', 'is-open', 'tilt-' + tilt);
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'true');
      }
    } else {
      dropdown.classList.remove('open', 'is-open');
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'false');
      }
    }
  }

  function closeAllSelectMenus(dropdowns, except) {
    dropdowns.forEach(function (dropdown) {
      if (dropdown !== except && dropdown.classList.contains('select-menu')) {
        setSelectMenuOpen(dropdown, false);
      }
    });
  }

  function initSelectMenus(navbar) {
    var selectMenus = navbar.querySelectorAll('.select-menu');
    if (!selectMenus.length) {
      return;
    }

    selectMenus.forEach(function (dropdown) {
      var trigger = dropdown.querySelector('.button');
      if (!trigger) {
        return;
      }

      setSelectMenuOffset(dropdown);

      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();

        var isOpen = !dropdown.classList.contains('open');
        closeAllSelectMenus(selectMenus, null);
        setSelectMenuOpen(dropdown, isOpen);
      });

      dropdown.querySelectorAll('ul a').forEach(function (link) {
        link.addEventListener('click', function () {
          setSelectMenuOpen(dropdown, false);
        });
      });
    });

    window.addEventListener('resize', function () {
      selectMenus.forEach(setSelectMenuOffset);
    });

    document.addEventListener('click', function (event) {
      selectMenus.forEach(function (dropdown) {
        if (!dropdown.contains(event.target)) {
          setSelectMenuOpen(dropdown, false);
        }
      });
    });
  }

  function closeAllDropdowns(dropdowns, except) {
    dropdowns.forEach(function (dropdown) {
      if (dropdown === except) {
        return;
      }
      dropdown.classList.remove('is-open', 'open');
      positionDropdownFlyout(dropdown, false);
      var trigger = dropdown.querySelector(
        '.gh-nav-dropdown__trigger, .gh-categories-dropdown__trigger'
      );
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function usesFlyoutPortal(dropdown) {
    return (
      dropdown &&
      (dropdown.classList.contains('gh-nav-dropdown--products') ||
        dropdown.classList.contains('gh-categories-dropdown'))
    );
  }

  function getPortaledFlyout(dropdown) {
    if (!usesFlyoutPortal(dropdown)) {
      return null;
    }
    return dropdown._portaledFlyout || dropdown.querySelector('.gh-nav-dropdown__flyout');
  }

  function restorePortaledFlyout(dropdown) {
    var flyout = dropdown._portaledFlyout;
    var placeholder = dropdown._portaledFlyoutPlaceholder;
    if (!flyout || !placeholder || !placeholder.parentNode) {
      return;
    }

    placeholder.parentNode.replaceChild(flyout, placeholder);
    delete dropdown._portaledFlyout;
    delete dropdown._portaledFlyoutPlaceholder;
  }

  function dropdownContainsTarget(dropdown, target) {
    if (dropdown.contains(target)) {
      return true;
    }
    if (dropdown._portaledFlyout && dropdown._portaledFlyout.contains(target)) {
      return true;
    }
    return false;
  }

  function positionDropdownFlyout(dropdown, open) {
    if (!usesFlyoutPortal(dropdown)) {
      return;
    }

    var flyout = getPortaledFlyout(dropdown);
    var trigger = dropdown.querySelector(
      '.gh-nav-dropdown__trigger, .gh-categories-dropdown__trigger'
    );
    if (!flyout || !trigger) {
      return;
    }

    if (!open || !window.matchMedia('(min-width: 1024px)').matches) {
      flyout.classList.remove('gh-nav-flyout--fixed', 'is-open');
      flyout.style.position = '';
      flyout.style.top = '';
      flyout.style.left = '';
      flyout.style.width = '';
      flyout.style.zIndex = '';
      restorePortaledFlyout(dropdown);
      return;
    }

    if (!dropdown._portaledFlyout) {
      var placeholder = document.createComment('gh-nav-flyout');
      flyout.parentNode.replaceChild(placeholder, flyout);
      dropdown._portaledFlyout = flyout;
      dropdown._portaledFlyoutPlaceholder = placeholder;
      document.body.appendChild(flyout);
    }

    var navbar = dropdown.closest('.gh-navbar');
    var triggerRect = trigger.getBoundingClientRect();
    var navbarBottom = navbar ? navbar.getBoundingClientRect().bottom : triggerRect.bottom + 8;
    var menuWidth = 280;
    var left = triggerRect.left;

    if (left + menuWidth > window.innerWidth - 12) {
      left = window.innerWidth - menuWidth - 12;
    }
    if (left < 12) {
      left = 12;
    }

    flyout.classList.add('gh-nav-flyout--fixed', 'is-open');
    flyout.style.position = 'fixed';
    flyout.style.top = navbarBottom + 6 + 'px';
    flyout.style.left = left + 'px';
    flyout.style.width = menuWidth + 'px';
    flyout.style.zIndex = '3000';
  }

  function syncDropdownFlyouts(navbar) {
    navbar.querySelectorAll('.gh-nav-dropdown--products, .gh-categories-dropdown').forEach(function (dropdown) {
      var open =
        dropdown.classList.contains('is-open') ||
        dropdown.matches(':hover') ||
        dropdown.contains(document.activeElement);
      positionDropdownFlyout(dropdown, open);
    });
  }

  function initDropdowns(navbar) {
    var dropdowns = navbar.querySelectorAll('.gh-nav-dropdown, .gh-categories-dropdown');
    var selectMenus = navbar.querySelectorAll('.select-menu');

    if (selectMenus.length) {
      initSelectMenus(navbar);
      return;
    }

    if (!dropdowns.length) {
      return;
    }

    dropdowns.forEach(function (dropdown) {
      var trigger = dropdown.querySelector(
        '.gh-nav-dropdown__trigger, .gh-categories-dropdown__trigger'
      );
      if (!trigger) {
        return;
      }

      var closeTimer;

      trigger.addEventListener('click', function (event) {
        var isProducts = dropdown.classList.contains('gh-nav-dropdown--products');
        var isCategories = dropdown.classList.contains('gh-categories-dropdown');
        var isMobile = window.matchMedia('(max-width: 1023px)').matches;
        if (!isMobile && !isProducts && !isCategories) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();

        var isOpen = dropdown.classList.contains('is-open');

        if ((isProducts || isCategories) && isOpen) {
          dropdown.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          positionDropdownFlyout(dropdown, false);
          return;
        }

        closeAllDropdowns(dropdowns, null);
        dropdown.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        positionDropdownFlyout(dropdown, true);
      });

      dropdown.addEventListener('mouseenter', function () {
        if (!window.matchMedia('(min-width: 1024px)').matches) {
          return;
        }
        window.clearTimeout(closeTimer);
        dropdown.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        positionDropdownFlyout(dropdown, true);
      });

      dropdown.addEventListener('mouseleave', function () {
        if (!window.matchMedia('(min-width: 1024px)').matches) {
          return;
        }
        closeTimer = window.setTimeout(function () {
          dropdown.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          positionDropdownFlyout(dropdown, false);
        }, 180);
      });

      if (usesFlyoutPortal(dropdown)) {
        var portaledFlyout = dropdown.querySelector('.gh-nav-dropdown__flyout');
        if (portaledFlyout) {
          portaledFlyout.addEventListener('mouseenter', function () {
            if (!window.matchMedia('(min-width: 1024px)').matches) {
              return;
            }
            window.clearTimeout(closeTimer);
            dropdown.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          });

          portaledFlyout.addEventListener('mouseleave', function () {
            if (!window.matchMedia('(min-width: 1024px)').matches) {
              return;
            }
            closeTimer = window.setTimeout(function () {
              dropdown.classList.remove('is-open');
              trigger.setAttribute('aria-expanded', 'false');
              positionDropdownFlyout(dropdown, false);
            }, 180);
          });
        }

        trigger.addEventListener('focus', function () {
          if (!window.matchMedia('(min-width: 1024px)').matches) {
            return;
          }
          positionDropdownFlyout(dropdown, true);
        });
      }

      dropdown.querySelectorAll('.gh-nav-dropdown__item, .gh-nav-dropdown__product').forEach(function (link) {
        link.addEventListener('click', function () {
          closeAllDropdowns(dropdowns, null);
        });
      });
    });

    document.addEventListener('click', function (event) {
      dropdowns.forEach(function (dropdown) {
        if (!dropdownContainsTarget(dropdown, event.target)) {
          dropdown.classList.remove('is-open', 'open');
          positionDropdownFlyout(dropdown, false);
          var trigger = dropdown.querySelector(
            '.gh-nav-dropdown__trigger, .gh-categories-dropdown__trigger'
          );
          if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
          }
        }
      });
    });

    window.addEventListener('resize', function () {
      syncDropdownFlyouts(navbar);
    });

    window.addEventListener('scroll', function () {
      syncDropdownFlyouts(navbar);
    }, { passive: true });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') {
        return;
      }
      closeAllDropdowns(dropdowns, null);
    });
  }

  function initMobileMenu(navbar) {
    var toggle = navbar.querySelector('.gh-navbar__mobile-toggle');
    var panel = navbar.querySelector('#gh-navbar-panel');
    if (!toggle || !panel) {
      return;
    }

    toggle.addEventListener('click', function () {
      var isOpen = navbar.classList.toggle('is-mobile-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    panel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navbar.classList.remove('is-mobile-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (event) {
      if (!navbar.classList.contains('is-mobile-open')) {
        return;
      }
      if (navbar.contains(event.target)) {
        return;
      }
      navbar.classList.remove('is-mobile-open');
      toggle.setAttribute('aria-expanded', 'false');
    });

    window.addEventListener('resize', function () {
      if (window.matchMedia('(min-width: 1024px)').matches) {
        navbar.classList.remove('is-mobile-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function updateNavBadges() {
    var cartBadge = document.getElementById('nav-cart-badge');
    var wlBadge   = document.getElementById('nav-wl-badge');
    if (typeof Store === 'undefined') return;
    var cartCount = Store.cart.count();
    var wlCount   = Store.wishlist.items().length;
    if (cartBadge) {
      cartBadge.textContent = cartCount;
      cartBadge.style.display = cartCount > 0 ? 'flex' : 'none';
    }
    if (wlBadge) {
      wlBadge.textContent = wlCount;
      wlBadge.style.display = wlCount > 0 ? 'flex' : 'none';
    }
    // Auth state
    var loginLink = document.getElementById('nav-login-link');
    if (!loginLink) return;
    var user = Store.auth.current();
    if (user) {
      loginLink.textContent = user.name ? user.name.split(' ')[0] : 'Account';
      loginLink.href = '#';
      loginLink.title = 'Logged in as ' + user.email;
      if (!loginLink.dataset.authBound) {
        loginLink.dataset.authBound = '1';
        loginLink.addEventListener('click', function (e) {
          e.preventDefault();
          if (confirm('Sign out of Gadget Hub?')) {
            Store.auth.logout();
            window.location.href = './login.html';
          }
        });
      }
    } else {
      loginLink.textContent = 'Log in';
      loginLink.href = './login.html';
      loginLink.removeAttribute('title');
      delete loginLink.dataset.authBound;
    }
  }

  function initNavbar(navbar) {
    document.body.classList.add('gh-has-navbar');
    applyPageVisibility(navbar);
    markActiveNav(navbar);
    initDropdowns(navbar);
    initMobileMenu(navbar);
    setNavbarOffset(navbar);
    // Badges
    updateNavBadges();
    if (typeof Store !== 'undefined') {
      Store.events.on('cart:updated', updateNavBadges);
      Store.events.on('wishlist:updated', updateNavBadges);
      Store.events.on('auth:updated', updateNavBadges);
    }
    window.addEventListener('pageshow', updateNavBadges);
    window.addEventListener('gh:cart-updated', updateNavBadges);
    window.requestAnimationFrame(function () {
      setNavbarOffset(navbar);
    });

    if (typeof ResizeObserver !== 'undefined') {
      var observer = new ResizeObserver(function () {
        setNavbarOffset(navbar);
      });
      observer.observe(navbar);
    } else {
      window.addEventListener('resize', function () {
        setNavbarOffset(navbar);
      });
    }
  }

  function mountNavbar(html) {
    var mount = document.getElementById('gh-navbar-mount');
    if (!mount) {
      return;
    }

    mount.outerHTML = html.trim();
    var navbar = document.getElementById('gh-navbar');
    if (!navbar) {
      return;
    }

    initNavbar(navbar);
    document.dispatchEvent(new CustomEvent('gh:partials-loaded'));
  }

  function loadNavbar() {
    fetch(NAVBAR_PARTIAL + '?v=navbar-fix-v3', { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Navbar partial unavailable');
        }
        return response.text();
      })
      .then(mountNavbar)
      .catch(function () {
        console.error('Unable to load shared navbar partial.');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadNavbar);
  } else {
    loadNavbar();
  }
})();
