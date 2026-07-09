/* ========================================================
   GADGET HUB — Global Store
   Cart, Wishlist, Auth via localStorage
   ======================================================== */

(function (window) {
  'use strict';

  /* ---- Product Catalog ---- */
  var PRODUCTS = [
    {
      id: 'headphone-001',
      slug: 'headphone-001',
      name: 'Sony WH-1000XM5 Wireless Headphones',
      brand: 'Sony',
      category: 'headphones',
      price: 24990,
      mrp: 34990,
      discount: 29,
      rating: 4.6,
      reviewCount: 2845,
      image: '../asset/trending-headphones.png',
      images: ['../asset/trending-headphones.png', '../asset/headphone_cat.png'],
      badge: 'Best Seller',
      stock: 15,
      description: 'Industry-leading noise cancellation with Auto NC Optimizer. Speak-to-Chat and Multipoint connection. Up to 30hr battery with quick charge.',
      specs: [
        { label: 'Driver Size', value: '30mm' },
        { label: 'Frequency', value: '4Hz–40,000Hz' },
        { label: 'Battery Life', value: '30 hours' },
        { label: 'Connectivity', value: 'Bluetooth 5.2' },
        { label: 'Weight', value: '250g' },
        { label: 'Noise Cancellation', value: 'Active (ANC)' }
      ],
      delivery: 'Free delivery by Tomorrow',
      inStock: true
    },
    {
      id: 'watch-001',
      slug: 'watch-001',
      name: 'Apple Watch Series 9 (45mm)',
      brand: 'Apple',
      category: 'watches',
      price: 41900,
      mrp: 44900,
      discount: 7,
      rating: 4.8,
      reviewCount: 5612,
      image: '../asset/trending-watch.png',
      images: ['../asset/trending-watch.png', '../asset/explore_watches.png'],
      badge: 'New',
      stock: 8,
      description: 'The most advanced Apple Watch yet. Double Tap gesture, brighter display, S9 chip, and 18-hour battery life.',
      specs: [
        { label: 'Display', value: '45mm Always-On Retina' },
        { label: 'Chip', value: 'Apple S9' },
        { label: 'Battery', value: '18 hours' },
        { label: 'Water Resistance', value: '50m' },
        { label: 'Connectivity', value: 'GPS + Cellular' },
        { label: 'Storage', value: '64GB' }
      ],
      delivery: 'Free delivery by Tomorrow',
      inStock: true
    },
    {
      id: 'laptop-001',
      slug: 'laptop-001',
      name: 'MacBook Air M3 (15-inch)',
      brand: 'Apple',
      category: 'laptops',
      price: 134900,
      mrp: 149900,
      discount: 10,
      rating: 4.9,
      reviewCount: 3201,
      image: '../asset/trending-macbook.png',
      images: ['../asset/trending-macbook.png', '../asset/Cat_laptop.png'],
      badge: 'Top Rated',
      stock: 5,
      description: 'The M3 chip brings a new level of performance, with an 18-hour battery, stunning 15.3-inch Liquid Retina display, and all-day battery.',
      specs: [
        { label: 'Chip', value: 'Apple M3' },
        { label: 'RAM', value: '8GB Unified Memory' },
        { label: 'Storage', value: '256GB SSD' },
        { label: 'Display', value: '15.3" Liquid Retina' },
        { label: 'Battery', value: '18 hours' },
        { label: 'Weight', value: '1.51 kg' }
      ],
      delivery: 'Free delivery in 2 days',
      inStock: true
    },
    {
      id: 'mirror-001',
      slug: 'mirror-001',
      name: 'Artessa Smart Mirror Pro',
      brand: 'Artessa',
      category: 'mirrors',
      price: 35999,
      mrp: 49999,
      discount: 28,
      rating: 4.4,
      reviewCount: 412,
      image: '../asset/explore_smart mirror .png',
      images: ['../asset/explore_smart mirror .png', '../asset/Artessa mirror.png'],
      badge: 'Limited Stock',
      stock: 3,
      description: 'Full-length smart mirror with embedded display, voice control, and smart home integration. Perfect for morning routines.',
      specs: [
        { label: 'Display', value: '32" 4K Touch' },
        { label: 'OS', value: 'Android 11' },
        { label: 'Voice Assistant', value: 'Alexa + Google' },
        { label: 'Camera', value: '5MP Built-in' },
        { label: 'Connectivity', value: 'Wi-Fi, BT 5.0' },
        { label: 'Power', value: '45W' }
      ],
      delivery: 'Free delivery in 3 days',
      inStock: true
    },
    {
      id: 'phone-001',
      slug: 'phone-001',
      name: 'iPhone 16e 128GB',
      brand: 'Apple',
      category: 'phones',
      price: 51499,
      mrp: 59900,
      discount: 14,
      rating: 4.7,
      reviewCount: 9823,
      image: '../asset/trending-phones.png',
      images: ['../asset/trending-phones.png', '../asset/smartphones/iphone.png'],
      badge: 'Best Seller',
      stock: 20,
      description: 'Built for Apple Intelligence. A18 chip, Supersized Battery Life, 48MP Camera, Super Retina XDR Display.',
      specs: [
        { label: 'Chip', value: 'A18' },
        { label: 'Storage', value: '128GB' },
        { label: 'Camera', value: '48MP Main + 12MP Ultra Wide' },
        { label: 'Display', value: '6.1" Super Retina XDR' },
        { label: 'Battery', value: '22 hours video' },
        { label: 'OS', value: 'iOS 18' }
      ],
      delivery: 'FREE delivery Tomorrow',
      inStock: true
    },
    {
      id: 'airpods-001',
      slug: 'airpods-001',
      name: 'AirPods Pro (2nd Gen) with MagSafe',
      brand: 'Apple',
      category: 'airpods',
      price: 18999,
      mrp: 24900,
      discount: 24,
      rating: 4.8,
      reviewCount: 7211,
      image: '../asset/trending-airpods.png',
      images: ['../asset/trending-airpods.png', '../asset/Airpods.png'],
      badge: 'Hot Deal',
      stock: 12,
      description: 'Up to 2x more Active Noise Cancellation. Adaptive Audio. Personalised Spatial Audio with dynamic head tracking.',
      specs: [
        { label: 'ANC', value: '2x more powerful' },
        { label: 'Battery', value: '6h + 24h (case)' },
        { label: 'Chip', value: 'Apple H2' },
        { label: 'Water Resistance', value: 'IPX4' },
        { label: 'Connectivity', value: 'Bluetooth 5.3' },
        { label: 'Audio', value: 'Spatial Audio + Dolby Atmos' }
      ],
      delivery: 'FREE delivery Tomorrow',
      inStock: true
    },
    {
      id: 'speaker-001',
      slug: 'speaker-001',
      name: 'Bose SoundLink Max Portable Speaker',
      brand: 'Bose',
      category: 'speakers',
      price: 32900,
      mrp: 39900,
      discount: 18,
      rating: 4.5,
      reviewCount: 1543,
      image: '../asset/explore_speaker (2).png',
      images: ['../asset/explore_speaker (2).png', '../asset/speaker_cat.png'],
      badge: 'Premium',
      stock: 7,
      description: 'Big, bold sound in a rugged portable design. 20-hour battery life, IP67 waterproof, and USB-C charging.',
      specs: [
        { label: 'Battery', value: '20 hours' },
        { label: 'Water Resistance', value: 'IP67' },
        { label: 'Connectivity', value: 'Bluetooth 5.3 + USB-C' },
        { label: 'Dimensions', value: '240 x 110 x 110mm' },
        { label: 'Weight', value: '1.8 kg' },
        { label: 'Aux Input', value: '3.5mm Jack' }
      ],
      delivery: 'Free delivery in 2 days',
      inStock: true
    },
    {
      id: 'chair-001',
      slug: 'chair-001',
      name: 'Gadget Hub Smart Posture Chair Pro',
      brand: 'Gadget Hub',
      category: 'chairs',
      price: 28999,
      mrp: 44999,
      discount: 36,
      rating: 4.3,
      reviewCount: 678,
      image: '../asset/explore_chair.png',
      images: ['../asset/explore_chair.png', '../asset/Cat_chair.png'],
      badge: 'Exclusive',
      stock: 4,
      description: 'Smart posture and muscle strain detection. Real-time feedback via app. Ergonomic design for all-day comfort.',
      specs: [
        { label: 'Sensors', value: 'Posture + Strain Detection' },
        { label: 'Material', value: 'Premium Mesh + Memory Foam' },
        { label: 'Max Load', value: '150 kg' },
        { label: 'Armrests', value: '4D Adjustable' },
        { label: 'Connectivity', value: 'Bluetooth 5.0' },
        { label: 'App Support', value: 'iOS & Android' }
      ],
      delivery: 'Free delivery in 5–7 days',
      inStock: true
    },
    {
      id: 'desktop-001',
      slug: 'desktop-001',
      name: 'Apple iMac 24" (M3, 8-core)',
      brand: 'Apple',
      category: 'desktops',
      price: 134900,
      mrp: 159900,
      discount: 16,
      rating: 4.9,
      reviewCount: 2110,
      image: '../asset/monitor_desktop.png',
      images: ['../asset/monitor_desktop.png', '../asset/Cat_desktop.png'],
      badge: 'New Arrival',
      stock: 6,
      description: 'Strikingly thin design, M3 chip, stunning 4.5K Retina display, 1080p FaceTime camera, and rich six-speaker sound.',
      specs: [
        { label: 'Chip', value: 'Apple M3 (8-core)' },
        { label: 'Display', value: '24" 4.5K Retina' },
        { label: 'RAM', value: '8GB Unified Memory' },
        { label: 'Storage', value: '256GB SSD' },
        { label: 'Camera', value: '1080p FaceTime HD' },
        { label: 'Weight', value: '4.48 kg' }
      ],
      delivery: 'Free delivery in 2–3 days',
      inStock: true
    }
  ];

  /* ---- Persistent storage (localStorage + sessionStorage + memory fallback) ---- */
  var STORAGE_KEYS = {
    cart: 'gh_cart',
    wishlist: 'gh_wishlist'
  };

  if (!window.__GH_MEM__) {
    window.__GH_MEM__ = {};
  }

  function readRaw(key) {
    var value = null;
    try {
      value = localStorage.getItem(key);
      if (value !== null) return value;
    } catch (e) { /* blocked */ }
    try {
      value = sessionStorage.getItem(key);
      if (value !== null) return value;
    } catch (e) { /* blocked */ }
    return window.__GH_MEM__[key] || null;
  }

  function writeRaw(key, value) {
    window.__GH_MEM__[key] = value;
    try {
      localStorage.setItem(key, value);
    } catch (e) { /* blocked */ }
    try {
      sessionStorage.setItem(key, value);
    } catch (e) { /* blocked */ }
  }

  function readList(key) {
    try {
      var raw = readRaw(key);
      var parsed = JSON.parse(raw || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeList(key, list) {
    writeRaw(key, JSON.stringify(list));
  }

  function hydrateCartItem(item) {
    var product = getProductById(item.id);
    if (!product) return item;
    return {
      id: product.id,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: product.price,
      mrp: product.mrp,
      qty: item.qty || 1
    };
  }

  function hydrateWishlistItem(item) {
    var product = getProductById(item.id);
    if (!product) return item;
    return {
      id: product.id,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: product.price,
      mrp: product.mrp
    };
  }

  function getCart() {
    return readList(STORAGE_KEYS.cart).map(hydrateCartItem);
  }

  function saveCart(cart) {
    var slim = cart.map(function (i) {
      return { id: i.id, qty: i.qty || 1 };
    });
    writeList(STORAGE_KEYS.cart, slim);
  }

  function getWishlist() {
    return readList(STORAGE_KEYS.wishlist).map(hydrateWishlistItem);
  }

  function saveWishlist(wl) {
    var slim = wl.map(function (i) {
      return { id: i.id };
    });
    writeList(STORAGE_KEYS.wishlist, slim);
  }

  function getUser() {
    try { return JSON.parse(localStorage.getItem('gh_user') || 'null'); } catch (e) { return null; }
  }
  function saveUser(u) {
    if (u) localStorage.setItem('gh_user', JSON.stringify(u));
    else localStorage.removeItem('gh_user');
  }

  function getProductById(id) {
    return PRODUCTS.find(function (p) { return p.id === id || p.slug === id; }) || null;
  }

  function formatPrice(n) {
    return '₹' + n.toLocaleString('en-IN');
  }

  /* ---- Cart API ---- */
  var Cart = {
    items: function () { return getCart(); },
    count: function () {
      return getCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
    },
    total: function () {
      return getCart().reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
    },
    add: function (productId, qty) {
      var product = getProductById(productId);
      if (!product) return false;
      var slim = readList(STORAGE_KEYS.cart);
      var existing = slim.find(function (i) { return i.id === productId; });
      if (existing) {
        existing.qty = (existing.qty || 1) + (qty || 1);
      } else {
        slim.push({ id: product.id, qty: qty || 1 });
      }
      writeList(STORAGE_KEYS.cart, slim);
      Store.events.emit('cart:updated');
      try {
        window.dispatchEvent(new CustomEvent('gh:cart-updated'));
      } catch (e) { /* IE */ }
      return true;
    },
    remove: function (productId) {
      var slim = readList(STORAGE_KEYS.cart).filter(function (i) { return i.id !== productId; });
      writeList(STORAGE_KEYS.cart, slim);
      Store.events.emit('cart:updated');
    },
    updateQty: function (productId, qty) {
      var slim = readList(STORAGE_KEYS.cart);
      var item = slim.find(function (i) { return i.id === productId; });
      if (!item) return;
      if (qty < 1) { Cart.remove(productId); return; }
      item.qty = qty;
      writeList(STORAGE_KEYS.cart, slim);
      Store.events.emit('cart:updated');
    },
    clear: function () {
      writeList(STORAGE_KEYS.cart, []);
      Store.events.emit('cart:updated');
    }
  };

  /* ---- Wishlist API ---- */
  var Wishlist = {
    items: function () { return getWishlist(); },
    has: function (productId) {
      return readList(STORAGE_KEYS.wishlist).some(function (i) { return i.id === productId; });
    },
    add: function (productId) {
      if (!getProductById(productId)) return false;
      if (Wishlist.has(productId)) return true;
      var slim = readList(STORAGE_KEYS.wishlist);
      slim.push({ id: productId });
      writeList(STORAGE_KEYS.wishlist, slim);
      Store.events.emit('wishlist:updated');
      return true;
    },
    toggle: function (productId) {
      if (Wishlist.has(productId)) {
        Wishlist.remove(productId);
        return false;
      }
      return Wishlist.add(productId);
    },
    remove: function (productId) {
      var slim = readList(STORAGE_KEYS.wishlist).filter(function (i) { return i.id !== productId; });
      writeList(STORAGE_KEYS.wishlist, slim);
      Store.events.emit('wishlist:updated');
    }
  };

  /* ---- Auth API ---- */
  var Auth = {
    current: function () { return getUser(); },
    login: function (email, password) {
      var users = JSON.parse(localStorage.getItem('gh_users') || '[]');
      var user = users.find(function (u) { return u.email === email && u.password === btoa(password); });
      if (user) {
        saveUser({ name: user.name, email: user.email, phone: user.phone || '' });
        Store.events.emit('auth:updated');
        return true;
      }
      return false;
    },
    register: function (name, email, password, phone) {
      var users = JSON.parse(localStorage.getItem('gh_users') || '[]');
      if (users.find(function (u) { return u.email === email; })) return false;
      users.push({
        name: name,
        email: email,
        phone: phone || '',
        password: btoa(password)
      });
      localStorage.setItem('gh_users', JSON.stringify(users));
      saveUser({ name: name, email: email, phone: phone || '' });
      Store.events.emit('auth:updated');
      return true;
    },
    logout: function () { saveUser(null); Store.events.emit('auth:updated'); },
    googleLogin: function (profile) {
      if (!profile || !profile.email) return false;
      var users = JSON.parse(localStorage.getItem('gh_users') || '[]');
      var existing = users.find(function (u) { return u.email === profile.email; });
      if (!existing) {
        users.push({
          name: profile.name || profile.email.split('@')[0],
          email: profile.email,
          phone: '',
          password: '',
          googleId: profile.sub || '',
          picture: profile.picture || '',
          provider: 'google'
        });
        localStorage.setItem('gh_users', JSON.stringify(users));
      } else {
        if (profile.sub) existing.googleId = profile.sub;
        if (profile.picture) existing.picture = profile.picture;
        if (!existing.name && profile.name) existing.name = profile.name;
        existing.provider = existing.provider || 'google';
        localStorage.setItem('gh_users', JSON.stringify(users));
      }
      saveUser({
        name: profile.name || existing && existing.name || profile.email.split('@')[0],
        email: profile.email,
        phone: existing && existing.phone || '',
        picture: profile.picture || '',
        provider: 'google'
      });
      Store.events.emit('auth:updated');
      return true;
    }
  };

  /* ---- Event Bus ---- */
  var _listeners = {};
  var EventBus = {
    on: function (event, cb) {
      (_listeners[event] = _listeners[event] || []).push(cb);
    },
    emit: function (event, data) {
      (_listeners[event] || []).forEach(function (cb) { try { cb(data); } catch (e) {} });
    }
  };

  /* ---- Toast ---- */
  var Toast = {
    _container: null,
    _init: function () {
      if (this._container) return;
      var c = document.createElement('div');
      c.id = 'gh-toast-container';
      c.style.cssText = 'position:fixed;bottom:1.5rem;right:1.5rem;z-index:9999;display:flex;flex-direction:column;gap:0.5rem;pointer-events:none;';
      document.body.appendChild(c);
      this._container = c;
    },
    show: function (message, type) {
      this._init();
      var t = document.createElement('div');
      var colors = { success: '#16a34a', error: '#dc2626', info: '#2563eb', warn: '#d97706' };
      var bg = colors[type || 'success'] || colors.success;
      var icons = { success: '✓', error: '✕', info: 'ℹ', warn: '⚠' };
      var icon = icons[type || 'success'] || icons.success;
      t.style.cssText = [
        'background:' + bg,
        'color:#fff',
        'padding:0.75rem 1.25rem',
        'border-radius:0.75rem',
        'font-family:Inter,sans-serif',
        'font-size:0.875rem',
        'font-weight:600',
        'box-shadow:0 8px 24px rgba(0,0,0,0.25)',
        'display:flex',
        'align-items:center',
        'gap:0.625rem',
        'opacity:0',
        'transform:translateY(0.5rem)',
        'transition:all 0.3s ease',
        'pointer-events:none',
        'max-width:20rem'
      ].join(';');
      t.innerHTML = '<span style="font-size:1rem">' + icon + '</span><span>' + message + '</span>';
      this._container.appendChild(t);
      requestAnimationFrame(function () {
        t.style.opacity = '1';
        t.style.transform = 'translateY(0)';
      });
      setTimeout(function () {
        t.style.opacity = '0';
        t.style.transform = 'translateY(0.5rem)';
        setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 350);
      }, 3000);
    }
  };

  /* Cross-tab sync */
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEYS.cart) EventBus.emit('cart:updated');
    if (e.key === STORAGE_KEYS.wishlist) EventBus.emit('wishlist:updated');
  });

  /* ---- Public Store ---- */
  window.Store = {
    STORAGE_KEYS: STORAGE_KEYS,
    products: PRODUCTS,
    cart: Cart,
    wishlist: Wishlist,
    auth: Auth,
    events: EventBus,
    toast: Toast,
    getProduct: getProductById,
    formatPrice: formatPrice
  };

})(window);
