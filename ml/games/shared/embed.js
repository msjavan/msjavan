'use strict';

(() => {
  const params = new URLSearchParams(location.search);
  if (window.parent === window || params.get('embed') !== '1') return;

  document.documentElement.setAttribute('data-exercise-embed', '');
  document.addEventListener('DOMContentLoaded', () => {
    const app = document.querySelector('#app, #main');
    const target = location.protocol === 'file:' ? '*' : location.origin;
    let lastHeight;

    new ResizeObserver(() => {
      if (!app.firstElementChild) return;
      const height = Math.ceil(document.body.getBoundingClientRect().height);
      if (height === lastHeight) return;
      lastHeight = height;
      window.parent.postMessage({type: 'ml4-exercise-size', height}, target);
    }).observe(document.body);
  }, {once: true});
})();
