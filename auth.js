/* Gadget Hub GADGETS — Shared authentication UI helpers */
window.GhAuth = (function () {
  'use strict';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_RE = /^[6-9]\d{9}$/;

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  function showAlert(el, message, type) {
    if (!el) return;
    el.textContent = message;
    el.className = 'gh-auth-alert is-visible gh-auth-alert--' + (type || 'error');
  }

  function hideAlert(el) {
    if (!el) return;
    el.className = 'gh-auth-alert';
    el.textContent = '';
  }

  function setFieldError(input, errEl, message) {
    if (!input) return !!message;
    if (message) {
      input.classList.add('is-error');
      if (errEl) errEl.textContent = message;
    } else {
      input.classList.remove('is-error');
      if (errEl) errEl.textContent = '';
    }
    return !!message;
  }

  function bindPasswordToggle(toggleBtn, input) {
    if (!toggleBtn || !input) return;
    toggleBtn.addEventListener('click', function () {
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggleBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      toggleBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
    });
  }

  function getPasswordStrength(pw) {
    if (!pw) return { level: '', label: '', className: '' };
    var score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { level: 'weak', label: 'Weak', className: 'gh-auth-strength__fill--weak' };
    if (score === 2) return { level: 'fair', label: 'Fair', className: 'gh-auth-strength__fill--fair' };
    if (score === 3) return { level: 'good', label: 'Good', className: 'gh-auth-strength__fill--good' };
    return { level: 'strong', label: 'Strong', className: 'gh-auth-strength__fill--strong' };
  }

  function bindPasswordStrength(input, fillEl, textEl) {
    if (!input || !fillEl) return;
    input.addEventListener('input', function () {
      var s = getPasswordStrength(input.value);
      fillEl.className = 'gh-auth-strength__fill' + (s.className ? ' ' + s.className : '');
      if (textEl) {
        textEl.textContent = input.value ? 'Password strength: ' + s.label : '';
      }
    });
  }

  function setButtonLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.dataset.originalText = btn.textContent;
      btn.innerHTML = '<span class="gh-auth-btn__spinner" aria-hidden="true"></span> Please wait…';
    } else {
      btn.disabled = false;
      btn.classList.remove('is-loading');
      if (btn.dataset.originalText) btn.textContent = btn.dataset.originalText;
    }
  }

  function redirectIfLoggedIn() {
    if (typeof Store !== 'undefined' && Store.auth.current()) {
      window.location.href = './home.html';
      return true;
    }
    return false;
  }

  function getRedirectUrl() {
    var q = new URLSearchParams(window.location.search).get('redirect');
    if (!q) return './home.html';
    var lower = q.toLowerCase();
    if (lower.indexOf('login') !== -1 || lower.indexOf('signup') !== -1 || lower.indexOf('forgot-password') !== -1) {
      return './home.html';
    }
    return q;
  }

  function rememberEmail(email) {
    try {
      localStorage.setItem('gh_remember_email', email);
    } catch (e) { /* ignore */ }
  }

  function loadRememberedEmail(input) {
    try {
      var saved = localStorage.getItem('gh_remember_email');
      if (saved && input) input.value = saved;
    } catch (e) { /* ignore */ }
  }

  function clearRememberedEmail() {
    try {
      localStorage.removeItem('gh_remember_email');
    } catch (e) { /* ignore */ }
  }

  return {
    ready: ready,
    EMAIL_RE: EMAIL_RE,
    PHONE_RE: PHONE_RE,
    showAlert: showAlert,
    hideAlert: hideAlert,
    setFieldError: setFieldError,
    bindPasswordToggle: bindPasswordToggle,
    bindPasswordStrength: bindPasswordStrength,
    getPasswordStrength: getPasswordStrength,
    setButtonLoading: setButtonLoading,
    redirectIfLoggedIn: redirectIfLoggedIn,
    getRedirectUrl: getRedirectUrl,
    rememberEmail: rememberEmail,
    loadRememberedEmail: loadRememberedEmail,
    clearRememberedEmail: clearRememberedEmail
  };
})();
