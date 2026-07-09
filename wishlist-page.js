/* Gadget Hub — Wishlist page */
(function () {
  'use strict';

  var bound = false;

  function renderWishlist() {
    if (typeof Store === 'undefined') return;
    var root = document.getElementById('wishlist-root');
    if (!root) return;

    var items = Store.wishlist.items();

    if (!items.length) {
      root.innerHTML = [
        '<div class="ec-empty-state">',
        '  <div class="ec-empty-state__icon">♡</div>',
        '  <h2 class="ec-empty-state__title">Your wishlist is empty</h2>',
        '  <p class="ec-empty-state__lead">Save items you love from any product page.</p>',
        '  <a href="./home.html" class="ec-btn ec-btn--primary">Browse Gadgets</a>',
        '</div>'
      ].join('');
      return;
    }

    var cards = items.map(function (item) {
      return [
        '<div class="ec-wl-card" data-id="' + item.id + '">',
        '  <a href="./product.html?id=' + item.id + '" class="ec-wl-card__img-wrap">',
        '    <img src="' + item.image + '" alt="' + item.name + '" class="ec-wl-card__img" loading="lazy"/>',
        '  </a>',
        '  <div class="ec-wl-card__body">',
        '    <p class="ec-wl-card__brand">' + item.brand + '</p>',
        '    <h3 class="ec-wl-card__name"><a href="./product.html?id=' + item.id + '">' + item.name + '</a></h3>',
        '    <p class="ec-wl-card__price">' + Store.formatPrice(item.price) + '</p>',
        '    <div class="ec-wl-card__actions">',
        '      <button type="button" class="ec-btn ec-btn--primary ec-btn--sm" data-action="cart" data-id="' + item.id + '">Move to Cart</button>',
        '      <button type="button" class="ec-btn ec-btn--ghost ec-btn--sm" data-action="remove" data-id="' + item.id + '">Remove</button>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('');
    }).join('');

    root.innerHTML = '<div class="ec-wl-grid is-visible">' + cards + '</div>';
  }

  function bindActions() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('#wishlist-root [data-action]');
      if (!btn || typeof Store === 'undefined') return;
      var id = btn.getAttribute('data-id');
      if (btn.getAttribute('data-action') === 'cart') {
        Store.cart.add(id);
        Store.toast.show('Product added to cart', 'success');
      } else if (btn.getAttribute('data-action') === 'remove') {
        Store.wishlist.remove(id);
        Store.toast.show('Removed from wishlist', 'info');
      }
    });
  }

  function init() {
    bindActions();
    renderWishlist();
    Store.events.on('wishlist:updated', renderWishlist);
  }

  window.addEventListener('pageshow', function () {
    if (typeof Store !== 'undefined') renderWishlist();
  });

  window.addEventListener('storage', function (e) {
    if (e.key === Store.STORAGE_KEYS.wishlist && typeof Store !== 'undefined') {
      Store.events.emit('wishlist:updated');
    }
  });

  onGhReady(init);
})();
