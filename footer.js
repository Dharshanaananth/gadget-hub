(function () {
  var FOOTER_PARTIAL = '../partials/footer.html';

  function mountFooter(html) {
    var mount = document.getElementById('gh-footer-mount');
    if (!mount) {
      return;
    }

    mount.outerHTML = html.trim();
  }

  function loadFooter() {
    fetch(FOOTER_PARTIAL, { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Footer partial unavailable');
        }
        return response.text();
      })
      .then(mountFooter)
      .catch(function () {
        console.error('Unable to load shared footer partial.');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadFooter);
  } else {
    loadFooter();
  }
})();
