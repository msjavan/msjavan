'use strict';

(() => {
  const { app, q, all, fa, escapeHTML: esc, dateKey, dateLabel, afterDays, records, stamp } = Practice;
  const book=records('forecast');
  const drafts=records('forecast-drafts');
  function keepDraft(form, id) {
    const saved = drafts.read(id);
    for (const field of form.elements) {
      if (field.name && saved && Object.hasOwn(saved.values, field.name)) field.value = saved.values[field.name];
    }
    form.addEventListener('input', () => drafts.save({id, values:Object.fromEntries(new FormData(form))}));
  }
  const initialView = new URLSearchParams(location.search).get('view');
  let tab=initialView==='new'?'new':'open',review=null;
  function go(next,id=null){tab=next;review=id;draw();}
  function value(row,v){return row.kind==='number'?fa(v)+' '+esc(row.unit):(v==='yes'?'رخ می‌دهد':'رخ نمی‌دهد');}
  function result(row){
   if(row.kind==='event')return row.actual===row.guess?'همان اتفاقی افتاد که پیش‌بینی کرده بودی.':'نتیجه با پیش‌بینی‌ات فرق داشت.';
   const delta=Number((row.actual-row.guess).toFixed(4));
   return delta===0?'نتیجه دقیقاً برابر حدس تو بود.':'نتیجه '+fa(Math.abs(delta))+' '+esc(row.unit)+(delta>0?' بیشتر':' کمتر')+' از حدست بود.';
  }
  function draw(){
   const rows=book.list().sort((a,b)=>a.due.localeCompare(b.due)||b.created-a.created);
   const open=rows.filter(x=>!x.closed),closed=rows.filter(x=>x.closed).sort((a,b)=>b.closed-a.closed);
   app.innerHTML='<div class="tabs">'+[['open','در انتظار ('+fa(open.length)+')'],['new','ثبت پیش‌بینی'],['past','بازبینی‌ها ('+fa(closed.length)+')']].map(([k,t])=>'<button data-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</div><section class="panel" id="view"></section>';
   all('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));const v=q('#view');
   if(tab==='new'){
   v.innerHTML='<h2>پیش از آنکه نتیجه را بدانی</h2><form><label>چه چیزی را می‌خواهی پیش‌بینی کنی؟<input name="title" required maxlength="160" dir="auto" placeholder="مثلاً جمع کردن وسایل سفر چقدر طول می‌کشد؟"></label><label>نوع پیش‌بینی<select name="kind"><option value="number">مقدار عددی</option><option value="event">رخ دادن یک اتفاق</option></select></label><div class="cols" id="numbers"><label>حدست<input type="number" name="amount" required step="any"></label><label>واحد اندازه‌گیری<input name="unit" required maxlength="35" placeholder="مثلاً دقیقه"></label></div><label hidden id="event-label">حدس من<select name="event"><option value="yes">رخ می‌دهد</option><option value="no">رخ نمی‌دهد</option></select></label><label>چرا چنین حدسی می‌زنی؟<textarea name="reason" dir="auto" maxlength="500" required></textarea></label><label>تاریخ بازبینی<input name="due" type="date" required></label><button class="primary">ثبت در دفتر</button><p class="feedback" role="status"></p></form>';
   const f=q('form'), fields=f.elements;fields.due.min=dateKey();fields.due.value=afterDays(1);
   fields.kind.onchange=()=>{const isNum=fields.kind.value==='number';q('#numbers').hidden=!isNum;q('#event-label').hidden=isNum;fields.amount.required=isNum;fields.unit.required=isNum;};
   keepDraft(f, 'new');
   fields.kind.onchange();
   f.onsubmit=e=>{e.preventDefault();
     const kind=fields.kind.value,title=fields.title.value.trim(),reason=fields.reason.value.trim(),unit=kind==='number'?fields.unit.value.trim():'';
     const guess=kind==='number'?fields.amount.valueAsNumber:fields.event.value;
     if(!title||!reason||(kind==='number'&&(!unit||!Number.isFinite(guess)))){q('.feedback').textContent='عنوان، دلیل و مقدار پیش‌بینی را کامل کن.';return;}
     if(book.save({id:stamp(),created:Date.now(),due:fields.due.value,kind,title,reason,guess,unit})){drafts.remove('new');go('open');}
   };return;
   }
   const items=tab==='past'?closed:open;
   if(!items.length){
     v.innerHTML='<h2>'+(tab==='past'?'هنوز بازبینی ثبت نکرده‌ای':'دفترت برای یک حدس تازه آماده است')+'</h2><p>'+(tab==='past'?'وقتی نتیجه را کنار حدس اولیه ثبت کنی، مقایسه‌اش اینجا می‌آید.':'یک کار واقعی انتخاب کن. حدس و دلیلت را بنویس و در موعد بازبینی به دفتر برگرد.')+'</p><button class="primary" id="new">ثبت یک پیش‌بینی</button>';
     q('#new').onclick=()=>go('new');return;
   }
   const due=open.filter(r=>r.due<=dateKey()).length, numeric=closed.filter(r=>r.kind==='number');
   v.innerHTML='<h2>'+(tab==='past'?'حدس در برابر نتیجه':'موعدهای بازبینی')+'</h2><p class="muted">'+(tab==='open'?fa(due)+' پیش‌بینی برای بازبینی آماده است.':numeric.length?'در '+fa(numeric.filter(r=>r.actual>r.guess).length)+' مورد از '+fa(numeric.length)+' حدس عددی، نتیجه از حدست بیشتر بود.':'پیش‌بینی‌های بازبینی‌شده روی این دستگاه.')+'</p>'+
   items.map(r=>'<article class="item"><div class="row between"><h3 dir="auto">'+esc(r.title)+'</h3><span class="pill">'+dateLabel(r.due)+'</span></div><p>حدس اولیه · '+value(r,r.guess)+'</p><p dir="auto">'+esc(r.reason)+'</p>'+
   (r.closed?'<p>نتیجهٔ واقعی · '+value(r,r.actual)+'</p><p class="feedback">'+result(r)+'</p><p dir="auto">'+esc(r.note||'')+'</p>':r.id===review?
   '<form id="review"><label>نتیجهٔ واقعی'+(r.kind==='number'?'<input name="actual" type="number" step="any" required placeholder="'+esc(r.unit)+'">':'<select name="actual"><option value="yes">رخ داد</option><option value="no">رخ نداد</option></select>')+'</label><label>از این نتیجه چه یاد گرفتی؟ (اختیاری)<textarea dir="auto" maxlength="500" name="note"></textarea></label><div class="row"><button class="primary">ذخیرهٔ بازبینی</button><button type="button" id="cancel">انصراف</button></div></form>':
   (r.due<=dateKey()?'<button class="primary" data-review="'+esc(r.id)+'">ثبت نتیجه</button>':'<small>در تاریخ بازبینی به دفتر برگرد.</small>'))+
   '<div><button data-delete="'+esc(r.id)+'">حذف یادداشت</button></div></article>').join('');
   all('[data-review]').forEach(b=>b.onclick=()=>go('open',b.dataset.review));all('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('این یادداشت حذف شود؟')&&book.remove(b.dataset.delete)){drafts.remove(b.dataset.delete);go(tab);}});
   const f=q('#review');
   if(f){
   keepDraft(f, review);
   q('#cancel').onclick=()=>go('open');f.onsubmit=e=>{e.preventDefault();const r=book.read(review);
   if(!r||r.closed){go('past');return;}const actual=r.kind==='number'?f.elements.actual.valueAsNumber:f.elements.actual.value;
   if(r.kind==='number'&&!Number.isFinite(actual))return;
   if(book.save({...r,actual,note:f.elements.note.value.trim(),closed:Date.now()})){drafts.remove(review);go('past');}};}
  }
  addEventListener('storage',()=>{if(tab!=='new'&&!review)draw();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tab==='open'&&!review)draw();});
  draw();
})();
