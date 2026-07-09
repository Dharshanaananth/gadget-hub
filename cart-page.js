/* Gadget Hub — Shopping cart page */
(function () {
  'use strict';

  var bound = false;

  function renderCart() {
    if (typeof Store === 'undefined') return;
    var root = document.getElementById('cart-root');
    if (!root) return;

    var items = Store.cart.items();

    if (!items.length) {
      root.className = 'ec-cart-layout';
      root.innerHTML = [
        '<div class="ec-empty-state">',
        '  <div class="ec-empty-state__icon">🛒</div>',
        '  <h2 class="ec-empty-state__title">Your cart is empty</h2>',
        '  <p class="ec-empty-state__lead">Looks like you haven\'t added anything yet.</p>',
        '  <a href="./home.html" class="ec-btn ec-btn--primary">Continue Shopping</a>',
        '</div>'
      ].join('');
      return;
    }

    var rows = items.map(function (item) {
      var subtotal = item.price * item.qty;
      return [
        '<tr class="ec-cart-row" data-id="' + item.id + '">',
        '  <td class="ec-cart-cell ec-cart-cell--product">',
        '    <a href="./product.html?id=' + item.id + '" class="ec-cart-product">',
        '      <img src="' + item.image + '" alt="' + item.name + '" class="ec-cart-img" loading="lazy"/>',
        '      <div class="ec-cart-product__info">',
        '        <p class="ec-cart-product__brand">' + item.brand + '</p>',
        '        <h3 class="ec-cart-product__name">' + item.name + '</h3>',
        '        <p class="ec-cart-product__price">' + Store.formatPrice(item.price) + '</p>',
        '      </div>',
        '    </a>',
        '  </td>',
        '  <td class="ec-cart-cell ec-cart-cell--qty">',
        '    <div class="ec-qty-control">',
        '      <button type="button" class="ec-qty-btn" data-action="dec" data-id="' + item.id + '" aria-label="Decrease">−</button>',
        '      <span class="ec-qty-value">' + item.qty + '</span>',
        '      <button type="button" class="ec-qty-btn" data-action="inc" data-id="' + item.id + '" aria-label="Increase">+</button>',
        '    </div>',
        '  </td>',
        '  <td class="ec-cart-cell ec-cart-cell--subtotal">' + Store.formatPrice(subtotal) + '</td>',
        '  <td class="ec-cart-cell ec-cart-cell--remove">',
        '      <button type="button" class="ec-remove-btn" data-action="remove" data-id="' + item.id + '" aria-label="Remove">',
        '      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
        '    </button>',
        '  </td>',
        '</tr>'
      ].join('');
    }).join('');

    var total = Store.cart.total();
    var savings = items.reduce(function (s, i) {
      return s + ((i.mrp || i.price) - i.price) * i.qty;
    }, 0);

    root.className = 'ec-cart-layout is-visible';
    root.innerHTML = [
      '<div class="ec-cart-table-wrap">',
      '  <table class="ec-cart-table">',
      '    <thead><tr>',
      '      <th class="ec-cart-th">Product</th>',
      '      <th class="ec-cart-th">Quantity</th>',
      '      <th class="ec-cart-th">Subtotal</th>',
      '      <th class="ec-cart-th"></th>',
      '    </tr></thead>',
      '    <tbody>' + rows + '</tbody>',
      '  </table>',
      '</div>',
      '<aside class="ec-cart-summary">',
      '  <div class="ec-summary-card">',
      '    <h2 class="ec-summary-title">Order Summary</h2>',
      '    <div class="ec-summary-row"><span>Subtotal (' + Store.cart.count() + ' items)</span><span>' + Store.formatPrice(total) + '</span></div>',
      savings > 0 ? '<div class="ec-summary-row ec-summary-row--green"><span>You save</span><span>−' + Store.formatPrice(savings) + '</span></div>' : '',
      '    <div class="ec-summary-row"><span>Delivery</span><span class="text-green-600 font-semibold">FREE</span></div>',
      '    <div class="ec-summary-divider"></div>',
      '    <div class="ec-summary-row ec-summary-row--total"><span>Total</span><span>' + Store.formatPrice(total) + '</span></div>',
      '    <a href="./home.html" class="ec-btn ec-btn--primary ec-btn--block mt-4">Continue Shopping</a>',
      '  </div>',
      '</aside>'
    ].join('');
  }

  function bindActions() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('#cart-root [data-action]');
      if (!btn || typeof Store === 'undefined') return;
      var id = btn.getAttribute('data-id');
      var action = btn.getAttribute('data-action');
      var item = Store.cart.items().find(function (i) { return i.id === id; });
      if (action === 'inc') {
        Store.cart.updateQty(id, (item ? item.qty : 0) + 1);
        Store.toast.show('Quantity updated', 'info');
      } else if (action === 'dec') {
        Store.cart.updateQty(id, item ? item.qty - 1 : 0);
      } else if (action === 'remove') {
        Store.cart.remove(id);
        Store.toast.show('Removed from cart', 'info');
      }
    });
  }

  function init() {
    bindActions();
    renderCart();
    Store.events.on('cart:updated', renderCart);
  }

  window.addEventListener('pageshow', function () {
    if (typeof Store !== 'undefined') renderCart();
  });

  window.addEventListener('storage', function (e) {
    if (e.key === Store.STORAGE_KEYS.cart && typeof Store !== 'undefined') {
      Store.events.emit('cart:updated');
    }
  });

  onGhReady(init);
})();
