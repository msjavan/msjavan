'use strict';

if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
  window.addEventListener('load', async () => {
    const firstVisit = !navigator.serviceWorker.controller;
    try {
      await navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'});
      if (firstVisit) {
        const registration = await navigator.serviceWorker.ready;
        const images = Array.from(document.images)
          .filter(image => image.complete && image.naturalWidth)
          .map(image => image.currentSrc);
        registration.active.postMessage({type: 'reader-first-view', images});
      }
    } catch (error) {
      console.warn('Offline reader registration failed:', error);
    }
  }, {once: true});
}
