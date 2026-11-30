'use strict';

(() => {
  const { app, q, all, fa, dateKey, afterDays, dateLabel, escapeHTML: esc, records, stamp } = Practice;
  const cards=records('recall');
  let tab='review',editing=null,revealed=false,current=null;
  function importBookCard() {
    if (location.hash === '#deck') { tab='deck'; return; }
    if (!location.hash.startsWith('#keep-')) return;
    const key=location.hash.slice(6);
    if (keepBookCard(cards, key)) {
      history.replaceState(null, '', location.pathname + location.search);
      tab='deck';
      Practice.announce('کارت در جعبهٔ مرور شماست.');
    }
  }
  importBookCard();
  addEventListener('hashchange',()=>{importBookCard();draw();});
  const ordered=()=>cards.list().sort((a,b)=>a.due.localeCompare(b.due)||a.created-b.created);
  function go(next,id=null){tab=next;editing=id;revealed=false;current=null;draw();}
  function draw(){
   const rows=ordered(),due=rows.filter(c=>c.due<=dateKey());
   app.innerHTML='<div class="tabs" aria-label="بخش‌های یادم بیار">'+[['review','مرور امروز ('+fa(due.length)+')'],['new',editing?'ویرایش کارت':'ساخت کارت'],['deck','جعبهٔ جمله‌ها ('+fa(rows.length)+')']].map(([key,t])=>'<button data-tab="'+key+'" aria-pressed="'+(tab===key)+'">'+t+'</button>').join('')+'</div><section class="panel" id="view"></section>';
   all('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
   const view=q('#view');
   if(tab==='new'){
     const old=editing&&cards.read(editing);
     view.innerHTML='<h2>'+ (old?'ویرایش جمله':'یک جمله از زندگی خودت')+'</h2><form><label>در چه موقعیتی می‌خواستی این را بگویی؟<textarea name="cue" required maxlength="300" dir="auto" placeholder="مثلاً سفارش من هنوز نرسیده و می‌خواهم پیگیری کنم."></textarea></label><label>جمله‌ای که می‌خواهی به خاطر بسپاری<input name="answer" required maxlength="300" dir="auto" placeholder="Could you check on my order?"></label><button class="primary">ذخیرهٔ کارت</button><p class="feedback" role="status"></p></form>';
     const f=q('form');if(old){f.elements.cue.value=old.cue;f.elements.answer.value=old.answer;}
     f.onsubmit=e=>{e.preventDefault();const cue=f.elements.cue.value.trim(),answer=f.elements.answer.value.trim();
       if(!cue||!answer){q('.feedback').textContent='هر دو قسمت را کامل کن.';return;}
       const existing=editing?cards.read(editing):null;
       if(editing&&!existing){q('.feedback').textContent='این کارت در پنجرهٔ دیگری حذف شده است.';return;}
       if(cards.save({...existing,id:existing?.id||stamp(),cue,answer,due:dateKey(),interval:0,created:existing?.created||Date.now()}))go('review');
     };return;
   }
   if(tab==='deck'){
     view.innerHTML='<h2>جعبهٔ جمله‌ها</h2>'+(!rows.length?'<p>جعبه‌ات هنوز خالی است.</p><button id="add">ساخت اولین کارت</button>':rows.map(c=>'<article class="item"><strong dir="auto">'+esc(c.cue)+'</strong><p dir="auto">'+esc(c.answer)+'</p><small>مرور بعدی · '+dateLabel(c.due)+'</small><div class="row"><button data-edit="'+esc(c.id)+'">ویرایش</button><button data-del="'+esc(c.id)+'">حذف کارت</button></div></article>').join(''));
     all('[data-edit]').forEach(b=>b.onclick=()=>go('new',b.dataset.edit));
     all('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('این جمله از جعبه حذف شود؟')&&cards.remove(b.dataset.del))draw();});
     if(q('#add'))q('#add').onclick=()=>go('new');return;
   }
   const card=due.find(c=>c.id===current)||due[0];current=card?.id;
   if(!card){
     view.innerHTML='<h2>'+(rows.length?'مرور امروز تمام شد':'اولین کارتت را بساز')+'</h2><p>'+(rows.length?'مرور بعدی در '+dateLabel(rows[0].due)+' است.':'موقعیت را روی کارت و جمله را پشت آن می‌نویسی. موقع مرور اول خودت جواب می‌دهی.')+'</p><div class="row"><button class="primary" id="add">ساخت کارت</button>'+(!rows.length?'<button id="sample">امتحان با یک نمونه</button>':'')+'</div>';
     q('#add').onclick=()=>go('new');if(q('#sample'))q('#sample').onclick=()=>{if(cards.save({id:stamp(),cue:'در کافه می‌خواهی صورت‌حساب را بگیری. چه می‌گویی؟',answer:'Could I have the bill, please?',created:Date.now(),interval:0,due:dateKey()}))go('review');};return;
   }
   view.innerHTML='<h2>از حافظه بگو</h2><p class="line" dir="auto">'+esc(card.cue)+'</p>'+(revealed?'<p class="feedback" dir="auto">'+esc(card.answer)+'</p><h3>چقدر یادت بود؟</h3><div class="actions"><button data-days="1">یادم نبود · فردا</button><button data-days="'+Math.max(2,card.interval)+'">با کمی مکث · '+fa(Math.max(2,card.interval))+' روز</button><button class="primary" data-days="'+Math.min(180,Math.max(4,card.interval*2))+'">راحت گفتم · '+fa(Math.min(180,Math.max(4,card.interval*2)))+' روز</button></div>':'<button class="primary" id="show">جمله را نشان بده</button>');
   if(!revealed){q('#show').onclick=()=>{revealed=true;draw();};return;}
   all('[data-days]').forEach(b=>b.onclick=()=>{const latest=cards.read(card.id);if(!latest||latest.due>dateKey()){go('review');return;}
     const interval=Number(b.dataset.days);if(cards.save({...latest,interval,due:afterDays(interval)}))go('review');});
  }
  addEventListener('storage',()=>{if(tab!=='new')go(tab);});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tab==='review')go(tab);});draw();
})();
