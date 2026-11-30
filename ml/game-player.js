'use strict';
const player = document.querySelector('.game-player');
if (typeof player.showModal === 'function') {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-play]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(link.href);
    url.searchParams.set('embed', '1');
    const frame = document.createElement('iframe');
    frame.title = link.dataset.play;
    if (url.pathname.endsWith('/echo/index.html')) frame.allow = 'microphone';
    frame.src = url.href;
    player.querySelector('strong').textContent = frame.title;
    player.append(frame);
    player.showModal();
  });
  player.querySelector('button').addEventListener('click', () => player.close());
  player.addEventListener('close', () => player.querySelector('iframe')?.remove());
}
