'use strict';

const Practice = (() => {
  const app=document.getElementById('app');
  const q=(sel,root=document)=>root.querySelector(sel);
  const all=(sel,root=document)=>[...root.querySelectorAll(sel)];
  const fa=n=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:2}).format(n);
  const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function afterDays(n){const d=new Date();d.setDate(d.getDate()+n);return dateKey(d);}
  const dateLabel=k=>new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'short',day:'numeric'}).format(new Date(k+'T12:00:00'));
  const stamp=()=>crypto.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  function dailyIndex(n){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%n;}
  function announce(text){q('#message, #plan-count').textContent=text;}
  function records(slug){
    const prefix='ml-practice.v1.'+slug+'.';
    const read=id=>{try{return JSON.parse(localStorage.getItem(prefix+id));}catch{return null;}};
    return {read,
      list(){try{return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>read(k.slice(prefix.length))).filter(Boolean);}catch{announce('مرورگر اجازهٔ خواندن داده‌های این دستگاه را نداد.');return [];}},
      save(row){try{localStorage.setItem(prefix+row.id,JSON.stringify(row));return true;}catch{announce('ذخیره انجام نشد. فضای ذخیره‌سازی مرورگر یا دسترسی آن را بررسی کن.');return false;}},
      remove(id){try{localStorage.removeItem(prefix+id);return true;}catch{announce('حذف انجام نشد. دسترسی مرورگر به فضای ذخیره‌سازی را بررسی کن.');return false;}}
    };
  }
  function bindSelect(selector,items,chosen,onSelect){
    const el=q(selector);el.innerHTML=items.map((s,i)=>'<option value="'+i+'">'+escapeHTML(s)+'</option>').join('');
    el.value=chosen;el.onchange=()=>onSelect(Number(el.value));
  }

  return { app, q, all, fa, escapeHTML, dateKey, afterDays, dateLabel, stamp, dailyIndex, announce, records, bindSelect };
})();
