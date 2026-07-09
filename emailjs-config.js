/**
 * EmailJS — Contact form credentials
 * Dashboard: https://dashboard.emailjs.com/
 *
 * Template variables (template_j7h5phi):
 *   {{first_name}} {{last_name}} {{name}} {{phone}} {{email}} {{subject}} {{message}}
 */
window.EMAILJS_CONFIG = {
  publicKey: 'avgWzyXJ6sEJIaU0IeY_l',
  serviceId: 'service_3ukofp8',
  templateId: 'template_j7h5phi'
};

(function () {
  function initEmailJS() {
    if (typeof emailjs === 'undefined' || !window.EMAILJS_CONFIG.publicKey) {
      return false;
    }
    emailjs.init({ publicKey: window.EMAILJS_CONFIG.publicKey });
    return true;
  }

  window.initEmailJS = initEmailJS;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEmailJS);
  } else {
    initEmailJS();
  }
})();
