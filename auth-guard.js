/**
 * Redirect unauthenticated visitors to Sign In.
 * Load immediately after store.js on protected pages.
 */
(function () {
  'use strict';

  var PUBLIC_PAGES = ['login.html', 'signup.html', 'forgot-password.html'];
  var page = (window.location.pathname.split('/').pop() || '').toLowerCase();

  if (PUBLIC_PAGES.indexOf(page) !== -1) {
    return;
  }

  if (typeof Store === 'undefined' || !Store.auth || !Store.auth.current()) {
    var returnTo = './' + page + window.location.search + window.location.hash;
    window.location.replace('./login.html?redirect=' + encodeURIComponent(returnTo));
  }
})();
