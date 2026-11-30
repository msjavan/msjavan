(() => {
  const catalog = document.querySelector('#games');
  const filters = catalog.querySelector('.filters');
  const cards = [...catalog.querySelectorAll('.game-card')];
  const buttons = [...filters.querySelectorAll('button')];
  const counter = catalog.querySelector('#game-count');
  const format = new Intl.NumberFormat('fa-IR');

  filters.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) {
        item.setAttribute('aria-pressed', String(item === button));
      }
      const group = button.dataset.filter;
      for (const card of cards) {
        card.hidden = group !== 'همه' && card.dataset.group !== group;
      }
      counter.textContent = format.format(cards.filter(card => !card.hidden).length) + ' تمرین';
    });
  }
})();
