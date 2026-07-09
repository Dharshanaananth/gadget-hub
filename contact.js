document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('gh-contact-form');
  var statusEl = document.getElementById('contact-form-status');
  var submitBtn = document.getElementById('contact-submit-btn');

  if (!form) {
    return;
  }

  var config = window.EMAILJS_CONFIG || {};
  var serviceId = (config.serviceId || 'service_3ukofp8').trim();
  var templateId = (config.templateId || 'template_j7h5phi').trim();
  var publicKey = (config.publicKey || 'avgWzyXJ6sEJIaU0IeY_l').trim();

  if (typeof emailjs === 'undefined') {
    showStatus(
      'Email service could not load. Please refresh the page or email dharshanaicity6@gmail.com directly.',
      'error'
    );
    return;
  }

  if (!publicKey || !serviceId || !templateId) {
    showStatus(
      'Email delivery is not configured. Please email dharshanaicity6@gmail.com directly.',
      'error'
    );
    return;
  }

  if (typeof window.initEmailJS === 'function') {
    window.initEmailJS();
  } else {
    emailjs.init({ publicKey: publicKey });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var firstName = (document.getElementById('contact-first-name').value || '').trim();
    var lastName = (document.getElementById('contact-last-name').value || '').trim();
    var phone = (document.getElementById('contact-phone').value || '').trim();
    var email = (document.getElementById('contact-email').value || '').trim();
    var subject = (document.getElementById('contact-subject').value || '').trim();
    var message = (document.getElementById('contact-message').value || '').trim();

    var templateParams = {
      first_name: firstName,
      last_name: lastName,
      name: [firstName, lastName].filter(Boolean).join(' '),
      phone: phone,
      email: email,
      from_email: email,
      reply_to: email,
      subject: subject || 'Contact form inquiry',
      message: message
    };

    setSubmitting(true);
    hideStatus();

    emailjs
      .send(serviceId, templateId, templateParams, { publicKey: publicKey })
      .then(function () {
        showStatus('Thank you! Your message was sent successfully.', 'success');
        form.reset();
      })
      .catch(function (err) {
        console.error('EmailJS error:', err);
        showStatus(
          'Sorry, we could not send your message. Please try again or email dharshanaicity6@gmail.com directly.',
          'error'
        );
      })
      .finally(function () {
        setSubmitting(false);
      });
  });

  function setSubmitting(isSubmitting) {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    submitBtn.textContent = isSubmitting ? 'Sending…' : 'Send Message';
  }

  function showStatus(message, type) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.hidden = false;
    statusEl.classList.remove('contact-form__status--success', 'contact-form__status--error');
    statusEl.classList.add(type === 'success' ? 'contact-form__status--success' : 'contact-form__status--error');
  }

  function hideStatus() {
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.textContent = '';
  }
});
