/**
 * Google Sign-In via Google Identity Services (GIS)
 */
(function (window) {
  'use strict';

  var scriptLoaded = false;
  var scriptLoading = false;
  var pendingInits = [];

  function getClientId() {
    var cfg = window.GOOGLE_AUTH_CONFIG || {};
    return (cfg.clientId || '').trim();
  }

  function isDemoMode() {
    var cfg = window.GOOGLE_AUTH_CONFIG || {};
    if (getClientId()) {
      return false;
    }
    return cfg.demoMode !== false;
  }

  function getFormEmail() {
    var emailInput = document.getElementById('email');
    return emailInput ? emailInput.value.trim() : '';
  }

  function getFormName() {
    var nameInput = document.getElementById('name');
    var name = nameInput ? nameInput.value.trim() : '';
    if (name) {
      return name;
    }
    var email = getFormEmail();
    return email ? email.split('@')[0] : 'Google User';
  }

  function runDemoGoogleSignIn(options) {
    var onSuccess = options && options.onSuccess;
    var onError = options && options.onError;
    var redirectUrl = (options && options.redirectUrl) || './home.html';
    var email = getFormEmail();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (onError) {
        onError('Enter a valid email address above, then click Continue with Google.');
      }
      return;
    }

    if (typeof Store === 'undefined' || !Store.auth || !Store.auth.googleLogin) {
      if (onError) onError('Authentication is unavailable. Please refresh and try again.');
      return;
    }

    var ok = Store.auth.googleLogin({
      name: getFormName(),
      email: email,
      picture: '',
      sub: 'demo-' + email
    });

    if (!ok) {
      if (onError) onError('Google sign-in failed. Please try again.');
      return;
    }

    if (onSuccess) {
      onSuccess({ email: email, name: getFormName() });
    } else {
      window.location.href = redirectUrl;
    }
  }

  function loadGisScript(callback) {
    if (window.google && window.google.accounts) {
      callback();
      return;
    }
    if (scriptLoaded) {
      callback();
      return;
    }
    pendingInits.push(callback);
    if (scriptLoading) return;
    scriptLoading = true;
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = function () {
      scriptLoaded = true;
      var queue = pendingInits.slice();
      pendingInits = [];
      queue.forEach(function (fn) { fn(); });
    };
    s.onerror = function () {
      scriptLoading = false;
      pendingInits = [];
    };
    document.head.appendChild(s);
  }

  function decodeJwt(token) {
    try {
      var base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var json = decodeURIComponent(
        atob(base64)
          .split('')
          .map(function (c) { return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2); })
          .join('')
      );
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  }

  function handleCredential(response, onSuccess, onError) {
    if (!response || !response.credential) {
      if (onError) onError('Google sign-in was cancelled.');
      return;
    }
    var payload = decodeJwt(response.credential);
    if (!payload || !payload.email) {
      if (onError) onError('Could not read your Google profile. Please try again.');
      return;
    }
    if (typeof Store === 'undefined' || !Store.auth || !Store.auth.googleLogin) {
      if (onError) onError('Authentication store is unavailable.');
      return;
    }
    var ok = Store.auth.googleLogin({
      name: payload.name || '',
      email: payload.email,
      picture: payload.picture || '',
      sub: payload.sub || ''
    });
    if (ok && onSuccess) {
      onSuccess(payload);
    } else if (onError) {
      onError('Sign-in failed. Please try again.');
    }
  }

  function bindCustomButton(buttonEl, options) {
    if (!buttonEl) return;

    var clientId = getClientId();
    var onSuccess = options && options.onSuccess;
    var onError = options && options.onError;
    var redirectUrl = (options && options.redirectUrl) || './home.html';

    if (!clientId) {
      buttonEl.addEventListener('click', function () {
        if (isDemoMode()) {
          runDemoGoogleSignIn({
            onSuccess: onSuccess,
            onError: onError,
            redirectUrl: redirectUrl
          });
          return;
        }
        var msg = 'Google sign-in is not configured. Add your Client ID in js/google-auth-config.js.';
        if (onError) onError(msg);
        else if (typeof Store !== 'undefined' && Store.toast) Store.toast.show(msg, 'error');
      });
      return;
    }

    var hiddenHost = document.createElement('div');
    hiddenHost.setAttribute('aria-hidden', 'true');
    hiddenHost.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;';
    buttonEl.parentNode.insertBefore(hiddenHost, buttonEl.nextSibling);

    loadGisScript(function () {
      if (!window.google || !window.google.accounts || !window.google.accounts.id) {
        if (onError) onError('Google sign-in could not be loaded.');
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: function (response) {
          handleCredential(response, function () {
            if (onSuccess) onSuccess();
            else window.location.href = redirectUrl;
          }, onError);
        },
        auto_select: false,
        cancel_on_tap_outside: true
      });

      window.google.accounts.id.renderButton(hiddenHost, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        width: 280
      });

      buttonEl.addEventListener('click', function () {
        var officialBtn = hiddenHost.querySelector('div[role="button"]');
        if (officialBtn) {
          officialBtn.click();
        } else {
          window.google.accounts.id.prompt();
        }
      });
    });
  }

  window.GhGoogleAuth = {
    getClientId: getClientId,
    isDemoMode: isDemoMode,
    bindButton: bindCustomButton
  };
})(window);
