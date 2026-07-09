/* Run callback when DOM is ready (never misses DOMContentLoaded). */
window.onGhReady = function (fn) {
  if (typeof fn !== 'function') return;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn);
  } else {
    fn();
  }
};
