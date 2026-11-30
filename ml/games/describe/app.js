'use strict';
(() => {
  const {app,q,fa,escapeHTML:esc,records} = Practice;
  const log=records('describe');
  const cards=[
    {id:'umbrella',object:'چتر', samples:['You hold it over your head when it rains.','It folds up and keeps your clothes dry in a shower.']},
    {id:'key',object:'کلید', samples:['You turn it in a lock to open a door.','It is a small metal object that lets you into your home.']},
    {id:'clock',object:'ساعت دیواری', samples:['You look at its hands to tell the time.','It hangs on the wall and shows you when to leave.']}
  ];
  let index=0;
  function draw(compare=false) {
    const card=cards[index], old=log.read(card.id);
    app.innerHTML='<section class="panel"><p>کارت '+fa(index+1)+' از '+fa(cards.length)+'</p><img class="object-card" src="'+card.id+'.png" width="200" height="160" alt="'+card.object+'"><h2>'+card.object+' را به انگلیسی توصیف کنید</h2>'+
      (compare ? '<h3>توصیف شما</h3><p dir="auto">'+esc(old?.answer || draft)+'</p><h3>دو بیان ممکن</h3>'+card.samples.map(s=>'<p lang="en" dir="ltr">'+s+'</p>').join('')+'<p>در توضیح خود کدام ویژگی یا کاربرد را می‌توانید دقیق‌تر بگویید؟</p><div class="row"><button id="edit">دوباره بنویسید</button><button class="primary" id="next">کارت بعدی</button></div>' :
      '<form><label>چه کاربردی دارد؟ نام انگلیسی آن را به کار نبرید.<textarea required maxlength="400" dir="auto"></textarea></label><button class="primary">دیدن دو نمونه</button><p role="status" class="feedback"></p></form>')+'</section>';
    if (compare) {
      q('#edit').onclick=()=>draw();
      q('#next').onclick=()=>{index=(index+1)%cards.length;draft="";draw();};
      return;
    }
    const input=q('textarea');input.value=old?.answer || draft;
    q('form').onsubmit=e=>{
      e.preventDefault();
      draft=input.value.trim();
      if(!draft || new RegExp('\\b'+card.id+'s?\\b','i').test(draft) || !/[a-z]/i.test(draft)){
        q('.feedback').textContent='با چند واژهٔ انگلیسی دربارهٔ کاربرد یا شکل آن بنویسید و نام شیء را حذف کنید.';return;
      }
      if (log.save({id:card.id,answer:draft})) draw(true);
    };
  }
  let draft='';
  draw();
})();
