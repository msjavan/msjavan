'use strict';

const RizbinUI = (() => {
  const paths = {
    home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    book:'<rect x="4" y="3" width="15" height="18" rx="2"/><path d="M8 3v18m3-13h5m-5 4h4"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    down:'<path d="M12 3v11m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    check:'<path d="m4 12 5 5L20 6"/>', glass:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
    play:'<path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    photo:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3"/>',
    link:'<path d="m10 14 4-4m-6 2-2 2a3.5 3.5 0 0 0 5 5l3-3m-4-8 3-3a3.5 3.5 0 0 1 5 5l-2 2"/>',
    spark:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/>'
  };
  const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
  const num = value => new Intl.NumberFormat('fa-IR').format(value);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function artwork(id) {
    return '<div aria-hidden="true" class="art art-'+id+'"><i class="orbit"></i>'+
      ({street:'<div class="street-sign">4B</div>',shop:'<div class="price-tag"><b>%</b><i></i></div>',cafe:'<div class="coffee"><i></i><b></b></div>',cart:'<div class="parcel"><i></i><b></b></div>'}[id])+
      '</div>';
  }
  function heroArt(mark) {
    return '<div class="hero-art" aria-hidden="true"><div class="grid-paper"></div><div class="bag"><i class="handle"></i><b class="bag-side"></b><span class="bag-stripes"></span><span class="bag-mark">%</span></div><div class="slip"><i></i><strong>'+mark+'</strong><b></b></div><span class="big-glass"><i></i></span><span class="twinkle t1">✦</span><span class="twinkle t2">✦</span></div>';
  }
  function dateKey(date = new Date()) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function dayAgo(offset) {
    const day = new Date();
    day.setDate(day.getDate()-offset);
    return day;
  }
  const prefix = 'rizbin.v1.done.';
  const memory = new Set();
  function complete(id) {
    const key = prefix + dateKey() + '.' + id;
    memory.add(key);
    try {localStorage.setItem(key,'1'); return true;} catch {return false;}
  }
  function entries() {
    const keys = new Set(memory);
    try { Object.keys(localStorage).filter(k=>k.startsWith(prefix)).forEach(k=>keys.add(k)); } catch {}
    return [...keys].map(k=>k.slice(prefix.length).split('.'));
  }

  return { icon, num, esc, artwork, heroArt, dateKey, dayAgo, complete, entries };
})();
