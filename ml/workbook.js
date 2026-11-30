'use strict';
(() => {
  const {records, fa} = Practice;
  const cards = records('recall');
  const plan = records('month-plan');
  const calendar = document.querySelector('#month-plan');
  const days = calendar.querySelector('.plan-days');
  const counter = calendar.querySelector('#plan-count');
  const note = calendar.querySelector('textarea');
  const links = document.querySelectorAll('.keep-card');
  const boxes = [];

  function refreshDayCount() {
    counter.textContent = fa(boxes.filter(box => box.checked).length) + ' روز از ۳۰ روز انجام شده';
  }
  for (let day = 1; day <= 30; day++) {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = day;
    label.append(box, 'روز ' + fa(day));
    days.append(label);
    boxes.push(box);
    box.addEventListener('change', () => {
      const ok = box.checked ? plan.save({id:day}) : plan.remove(day);
      if (!ok) { box.checked = !box.checked; return; }
      refreshDayCount();
    });
  }
  note.addEventListener('input', () => plan.save({id:'note', text:note.value}));
  function sync() {
    for (const box of boxes) box.checked = !!plan.read(box.value);
    if (document.activeElement !== note) note.value = plan.read('note')?.text || '';
    refreshDayCount();
    for (const link of links) {
      const saved = cards.read(link.dataset.card);
      link.textContent = saved ? 'در جعبهٔ مرور' : 'برای مرور نگه دار';
    }
  }

  for (const link of links) {
    link.addEventListener('click', event => {
      // Local files can have separate storage per document. Let the game save its own card there.
      if (location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (cards.read(link.dataset.card)) return;
      event.preventDefault();
      if (keepBookCard(cards, link.dataset.card)) link.textContent = 'در جعبهٔ مرور';
      else link.textContent = 'ذخیره نشد؛ دوباره تلاش کنید';
    });
  }
  sync();
  calendar.hidden = false;
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', sync);
})();
