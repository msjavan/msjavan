'use strict';

(() => {
  const activeFrames = new Map();

  window.addEventListener('message', event => {
    const exercise = activeFrames.get(event.source);
    if (!exercise || event.origin !== exercise.origin || event.data?.type !== 'ml4-exercise-size') return;
    const {height} = event.data;
    if (!Number.isSafeInteger(height) || height < 1) return;

    exercise.frame.height = height;
    clearTimeout(exercise.timeout);
    exercise.status.textContent = '';
  });

  for (const exercise of document.querySelectorAll('.exercise')) {
    const toggle = exercise.querySelector('[data-exercise-toggle]');
    const continueButton = exercise.querySelector('[data-exercise-continue]');
    const panel = exercise.querySelector('.exercise-panel');
    const player = exercise.querySelector('.exercise-player');
    const status = exercise.querySelector('.exercise-status');
    const link = exercise.querySelector('[data-exercise-app]');
    const nextHeading = exercise.closest('.sec').nextElementSibling.querySelector('.sec-title');
    let frame;

    function open() {
      const url = new URL(link.getAttribute('href'), document.baseURI);
      url.searchParams.set('embed', '1');

      frame = document.createElement('iframe');
      frame.title = exercise.querySelector('h4').textContent;
      frame.height = 240;
      frame.src = url.href;
      if (url.pathname.endsWith('/echo/index.html')) frame.allow = 'microphone';
      status.textContent = 'در حال آماده‌سازی تمرین…';
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.textContent = 'بستن تمرین';
      player.append(frame);
      const timeout = setTimeout(() => {
        status.textContent = 'اگر تمرین نمایش داده نشد، صفحهٔ مستقل آن را باز کنید.';
      }, 8000);
      const origin = url.protocol === 'file:' ? 'null' : url.origin;
      activeFrames.set(frame.contentWindow, {frame, origin, status, timeout});
    }

    function close() {
      const source = frame.contentWindow;
      clearTimeout(activeFrames.get(source).timeout);
      activeFrames.delete(source);
      frame.remove();
      frame = null;
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = 'شروع تمرین';
    }

    toggle.addEventListener('click', () => frame ? close() : open());
    continueButton.addEventListener('click', () => {
      nextHeading.tabIndex = -1;
      nextHeading.focus({preventScroll: true});
      close();
      nextHeading.scrollIntoView({block: 'start'});
    });
    toggle.hidden = false;
  }
})();
