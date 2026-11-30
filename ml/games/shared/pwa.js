'use strict';

(() => {
  const install = document.querySelector('#install');
  const guide = document.querySelector('#install-guide');
  if (location.protocol === 'file:' || !window.isSecureContext) {
    install.hidden = true;
    return;
  }

  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.href = './manifest.webmanifest';
  document.head.append(manifest);

  let pending;
  const standalone = matchMedia('(display-mode: standalone)');
  function updateInstall() {
    install.hidden = standalone.matches || navigator.standalone === true;
  }
  updateInstall();
  standalone.addEventListener('change', updateInstall);
  addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event;
  });
  addEventListener('appinstalled', () => {
    pending = null;
    install.hidden = true;
  });
  install.onclick = async () => {
    if (pending) {
      const event = pending;
      pending = null;
      try { await event.prompt(); return; } catch {}
    }
    guide.showModal();
  };
  guide.querySelector('button').onclick = () => guide.close();

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {
    document.querySelector('#message, #notice').textContent = 'ذخیرهٔ آفلاین انجام نشد. یک بار دیگر با اتصال اینترنت باز کن.';
  });
})();
