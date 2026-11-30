'use strict';

(() => {
  const { puzzles, shelves, total } = RizbinPuzzles;
  const { icon, num, esc, artwork, heroArt, dateKey, dayAgo, complete, entries } = RizbinUI;
  const { buildForm, decodeChallenge, sharedQuestion, challengePage } = RizbinChallenges;

  const main=document.querySelector('main'), nav=document.querySelector('nav');
  const todayTitle=()=>new Intl.DateTimeFormat('fa-IR',{weekday:'long',month:'long',day:'numeric'}).format(new Date());
  function daily() {
    const d=new Date();
    const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
    return puzzles[((day-20786)%puzzles.length+puzzles.length)%puzzles.length];
  }
  const link=(to, label, cls='secondary')=>'<a class="'+cls+'" href="#'+to+'">'+label+'</a>';
  function screen(title) {document.title=title+' | ریز‌بین';}
  function shelfCard(s) {
    return '<a class="shelf-card" href="#shelf/'+s.id+'">'+artwork(s.id)+'<div class="card-content"><span class="count">'+num(puzzles.filter(p=>p.shelf===s.id).length)+' معما</span><h3>'+s.title+'</h3><p>'+s.subtitle+'</p></div></a>';
  }
  function home() {
    screen('میز بازی');
    const p=daily(), done=entries().some(([day,id])=>day===dateKey() && id===p.id);
    main.innerHTML='<div class="title-line"><h1>میز بازی</h1><span class="date">'+icon('calendar')+todayTitle()+'</span></div>'+
      '<section class="hero"><div class="hero-copy"><span class="daily-label">'+icon('sun')+'معمای روز</span><h2>'+p.title+'</h2><p>'+p.clue+'</p><div class="hero-bottom">'+link('play/'+p.id,icon(done?'check':'play')+(done?'بازی دوباره':'شروع معما'),'primary lime')+'<span>'+icon('clock')+'۳ دقیقه</span></div></div>'+heroArt(p.mark)+'</section>'+
      '<div class="section-head"><h2>قفسهٔ معماها</h2><span>'+num(puzzles.length)+' معمای خواندن نشانه‌ها</span></div><div class="shelves">'+shelves.map(shelfCard).join('')+'</div>'+
      '<a class="create-call" href="#create"><span class="round-icon">'+icon('photo')+'</span><div><strong>من هم یکی پیدا کردم</strong><small>از یک تابلو یا رسید، برای دوستت معما بساز.</small></div><span class="call-plus">'+icon('plus')+'</span></a>';
  }
  function listShelf(s) {
    const group=puzzles.filter(p=>p.shelf===s.id), seen=new Set(entries().map(v=>v[1]));
    screen(s.title);
    main.innerHTML='<div class="narrow">'+link('home','میز بازی','crumb')+'<div class="shelf-banner">'+artwork(s.id)+'<div><h1>'+s.title+'</h1><p>'+s.subtitle+'</p></div></div><div class="stack">'+
      group.map(p=>'<a class="puzzle-row" href="#play/'+p.id+'"><span class="round-icon">'+icon(seen.has(p.id)?'check':'glass')+'</span><div><strong>'+p.title+'</strong><small>'+p.clue+'</small></div><span class="state">'+(seen.has(p.id)?'حل‌شده':'بازی')+'</span></a>').join('')+'</div></div>';
  }
  function receipt(p,variant) {
    const rows=p.bills[variant];
    return '<div class="receipt"><div class="receipt-head">'+icon('layers')+'رسید خرید <small>هزار تومان</small></div>'+p.items.map((name,i)=>'<div class="receipt-row"><span>'+name+'</span><bdi>'+num(rows[i])+'</bdi></div>').join('')+
      '<div class="receipt-row sum"><b>جمع پرداختی</b><bdi>'+num(total(rows))+'</bdi></div></div>';
  }
  function readNotice(p) {
    let meaning = true;
    function render() {
      const options = meaning ? p.read : p.actions;
      main.innerHTML='<div class="narrow">'+link('shelf/street','بازگشت به قفسه','crumb')+'<h1>'+p.title+'</h1><section class="panel game-panel"><p lang="en" dir="ltr" class="sign">'+esc(p.sign)+'</p><p>'+p.object+'</p><h2 tabindex="-1">'+(meaning?'پیام چه می‌گوید؟':p.question)+'</h2><div class="choices"></div><p role="status" class="feedback"></p><div id="action"></div></section></div>';
      const choices=main.querySelector('.choices'),feedback=main.querySelector('.feedback');
      options.forEach((label,index)=>{
        const button=document.createElement('button');button.textContent=label;choices.append(button);
        button.onclick=()=>{
          if(index!==(meaning?p.correct:p.action)){feedback.textContent='به تغییر یا محدودیت نوشته‌شده در پیام دقت کن و دوباره انتخاب کن.';return;}
          for(const item of choices.children)item.disabled=true;
          feedback.textContent=meaning?p.why:p.explanation;
          const next=document.createElement('button');next.className='primary';next.textContent=meaning?'حالا تصمیم بگیر':'دیدن نتیجه';main.querySelector('#action').append(next);
          next.onclick=()=>{if(meaning){meaning=false;render();main.querySelector('h2').focus();}else{complete(p.id);result(p);}};
          next.focus();
        };
      });
    }
    render();
  }
  function play(p) {
    screen(p.title);
    if(p.actions){readNotice(p);return;}
    let step=0, variant=0, solved=false;
    const names=['عبارت را بخوان','رسید را حساب کن','شرط را تغییر بده'];
    function draw(focus=false) {
      solved=false;
      const opts=step===0?p.read:step===1?p.calc.map(n=>num(n)+' هزار تومان'):p.labels;
      main.innerHTML='<div class="narrow">'+link('shelf/'+p.shelf,'بازگشت به قفسه','crumb')+link('shelf/street','اعلان‌های روزمره','crumb')+'<h1>'+p.title+'</h1><div class="stepbar" aria-label="گام '+num(step+1)+' از ۳">'+names.map((n,i)=>'<span class="'+(i<=step?'on':'')+'">'+num(i+1)+' · '+n+'</span>').join('')+'</div>'+
        '<div class="panel game-panel"><span class="sign" lang="en" dir="ltr">'+esc(step===2?p.labels[variant]:p.sign)+'</span><p>'+p.object+'</p><h2 tabindex="-1">'+(step===0?'تابلو چه می‌گوید؟':step===1?'جمع پرداختی چقدر است؟':p.goal)+'</h2>'+
        '<div class="choices">'+opts.map((v,i)=>'<button type="button" data-pick="'+i+'" '+(step===2?'dir="ltr" lang="en" aria-pressed="'+(i===variant)+'"':'')+'>'+esc(v)+'</button>').join('')+'</div><div id="bill">'+(step===2?receipt(p,variant):'')+'</div><p class="feedback" role="status"></p><div id="action">'+(step===2?'<button class="primary" id="check">بررسی رسید</button>':'')+'</div></div></div>';
      if(focus) main.querySelector('.game-panel h2').focus();
      const feedback=main.querySelector('.feedback'), action=main.querySelector('#action'), bill=main.querySelector('#bill');
      const buttons=[...main.querySelectorAll('[data-pick]')];
      function next(message) {
        solved=true;
        buttons.forEach(b=>b.disabled=true);
        feedback.className='feedback good';feedback.textContent=message;
        action.innerHTML='<button class="primary" id="advance">'+(step===2?'دیدن نتیجه':'گام بعدی')+'</button>';
        const advance=action.querySelector('button');
        advance.onclick=()=>{if(step===2) result(p);else {step++;draw(true);}};
        advance.focus();
      }
      buttons.forEach((b,i)=>b.onclick=()=>{
        if(solved)return;
        if(step===2) {
          variant=i;buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
          main.querySelector('.sign').textContent=p.labels[variant];
          bill.innerHTML=receipt(p,variant);feedback.textContent='جمع جدید: '+num(total(p.bills[variant]))+' هزار تومان';feedback.className='feedback';return;
        }
        const right=step===0?i===p.correct:p.calc[i]===total(p.bills[0]);
        if(right) {
          b.classList.add('correct');
          if(step===1)bill.innerHTML=receipt(p,0);
          next(step===0?p.why:'درست حساب کردی. جزئیات در رسید آمده است.');
        } else {
          feedback.className='feedback retry';feedback.textContent=step===0?'یک بار دیگر به عبارت انگلیسی دقت کن.':'دوباره قیمت و شرط تابلو را کنار هم بگذار.';
          b.classList.add('miss');
        }
      });
      if(step===2)main.querySelector('#check').onclick=()=>{
        if(total(p.bills[variant])===p.target) {
          const saved=complete(p.id);
          next(saved?'رسید با هدف معما جور درآمد.':'معما حل شد. ذخیرهٔ دائمی در این مرورگر در دسترس نیست.');
        } else {feedback.className='feedback retry';feedback.textContent='هنوز به مبلغ هدف نرسیده‌ای. یک شرط دیگر را امتحان کن.';}
      };
    }
    draw();
  }
  function result(p) {
    screen('نتیجهٔ بازی');
    const seen=new Set(entries().map(e=>e[1]));
    const next=puzzles.find(item=>item.shelf===p.shelf&&!seen.has(item.id)) || puzzles.find(item=>!seen.has(item.id));
    const onward=next?link('play/'+next.id,'معمای بعدی'):link('journal','دیدن دفتر کشف');
    main.innerHTML='<div class="narrow panel result"><div class="medal">'+icon('check')+'</div><h1 tabindex="-1">کشفش کردی!</h1><h2>'+p.title+'</h2><p>'+p.why+'</p><div class="actions">'+link('create',icon('photo')+'من هم یکی پیدا کردم','primary')+onward+link('shelf/street','اعلان‌ها و پیام‌های روزمره')+'</div></div>';
    main.querySelector('h1').focus();
  }
  function journal() {
    screen('دفتر کشف');
    const log=entries(), ids=new Set(log.map(e=>e[1])), days=new Set(log.map(e=>e[0]));
    const finished=puzzles.filter(p=>ids.has(p.id));
    let streak=0,offset=days.has(dateKey())?0:1;
    while(days.has(dateKey(dayAgo(offset+streak))))streak++;
    main.innerHTML='<div class="narrow"><h1>دفتر کشف</h1><p class="intro">کشف‌های ثبت‌شده روی این دستگاه</p><section class="panel"><div class="metrics"><div><b>'+num(finished.length)+' / '+num(puzzles.length)+'</b><span>معمای قفسه‌ها</span></div><div><b>'+num(streak)+'</b><span>روز پیاپی</span></div></div><h2>هفت روز اخیر</h2><div class="week">'+Array.from({length:7},(_,i)=>{
      const d=dayAgo(6-i), active=days.has(dateKey(d)), label=new Intl.DateTimeFormat('fa-IR',{weekday:'short'}).format(d);
      const dayNumber=new Intl.DateTimeFormat('fa-IR',{day:'numeric'}).format(d);
      return '<span aria-label="'+label+'، '+(active?'بازی کرده‌ای':'بدون بازی')+'"><i class="'+(active?'active':'')+'">'+(active?icon('check'):dayNumber)+'</i>'+label+'</span>';
    }).join('')+'</div></section><h2 class="subhead">معماهای حل‌شده</h2>'+
      (finished.length?'<div class="stack">'+finished.map(p=>link('play/'+p.id,icon('check')+p.title,'puzzle-row')).join('')+'</div>':'<div class="panel"><p>با حل اولین معما، کشفت اینجا ثبت می‌شود.</p>'+link('play/'+daily().id,'شروع معمای روز','primary')+'</div>')+'</div>';
  }
  function invite(code, c) {
    screen('چالش آماده است');
    if (location.protocol === 'file:') {
      main.innerHTML='<div class="narrow panel result"><h1>چالشت آماده است</h1><p dir="auto">'+esc(c.q)+'</p><p>فایل چالش را برای دوستت بفرست تا در مرورگر باز کند.</p><div class="actions"><a download="rizbin-challenge.html" class="primary" id="download">دریافت فایل چالش</a>'+link('challenge/'+code,'امتحان کردن چالش')+'</div></div>';
      const fileURL=URL.createObjectURL(new Blob([challengePage(c)],{type:'text/html;charset=utf-8'}));
      main.querySelector('#download').href=fileURL;
      addEventListener('hashchange',()=>URL.revokeObjectURL(fileURL),{once:true});
      return;
    }
    const url=new URL(location.href);url.searchParams.delete('embed');url.hash='challenge/'+code;
    main.innerHTML='<div class="narrow panel result"><div class="medal">'+icon('link')+'</div><h1>چالشت آماده است</h1><p dir="auto">'+esc(c.q)+'</p><label>پیوند مخصوص دوستت<input readonly dir="ltr" id="url"></label><div class="actions"><button class="primary" id="send">فرستادن چالش</button>'+link('challenge/'+code,'امتحان کردن چالش')+'</div><p class="feedback" role="status"></p></div>';
    const box=main.querySelector('#url'), feedback=main.querySelector('.feedback');box.value=url.href;
    main.querySelector('#send').onclick=async()=>{
      if(navigator.share) {try {await navigator.share({title:'چالش ریز‌بین',url:url.href});return;}catch(e){if(e.name==='AbortError')return;}}
      try{await navigator.clipboard.writeText(url.href);feedback.textContent='پیوند کپی شد.';}
      catch {box.focus();box.select();feedback.textContent='پیوند انتخاب شد. آن را کپی کن و برای دوستت بفرست.';}
    };
  }
  function friend(c) {
    screen('چالش یک دوست');main.innerHTML='<div class="narrow">'+sharedQuestion(c)+'</div>';
    const buttons=[...main.querySelectorAll('[data-answer]')], fb=main.querySelector('.feedback');
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(i!==c.r) {b.classList.add('miss');fb.textContent='هنوز حل نشده. دوباره به سرنخ نگاه کن.';return;}
      buttons.forEach(btn=>btn.disabled=true);b.classList.add('correct');
      fb.className='feedback good';fb.textContent='درست گفتی! '+c.e;
      complete('friend');
      main.querySelector('#after').innerHTML=link('create','برای دوستم یک چالش بسازم','primary');
    });
  }
  function route(focus=true) {
    const [view='home',param='']=location.hash.slice(1).split('/');
    const tabs=[['home','home','میز بازی'],['create','plus','ساخت چالش'],['journal','book','دفتر کشف']];
    const tab=['shelf','play','','home'].includes(view)?'home':view==='invite'?'create':view;
    nav.innerHTML=tabs.map(([href,glyph,text])=>'<a href="#'+href+'" '+(tab===href?'aria-current="page"':'')+'>'+icon(glyph)+text+'</a>').join('');
    const s=shelves.find(s=>s.id===param),p=puzzles.find(p=>p.id===param);
    if(!view || view==='home')home();
    else if(view==='shelf'&&s)listShelf(s);
    else if(view==='play'&&p)play(p);
    else if(view==='journal')journal();
    else if(view==='create'){screen('ساخت چالش');buildForm(main,code=>navigate('invite/'+code));}
    else if(['challenge','invite'].includes(view)&&decodeChallenge(param)) {
      const c=decodeChallenge(param);if(view==='invite')invite(param,c);else friend(c);
    } else {screen('پیوند نامعتبر');main.innerHTML='<div class="narrow panel"><h1>این پیوند کامل نیست</h1><p>پیوند کامل چالش را از فرستنده بگیر یا معمای روز را بازی کن.</p>'+link('home','رفتن به میز بازی','primary')+'</div>';}
    if(focus){main.focus({preventScroll:true});window.scrollTo(0,0);}
  }
  const embedded = window.parent !== window && new URLSearchParams(location.search).get('embed') === '1';
  function navigate(hash) {
    if (!embedded) {
      location.hash = hash;
      return;
    }
    history.replaceState(null, '', '#' + hash);
    route();
  }
  if (embedded) {
    main.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      event.preventDefault();
      navigate(anchor.hash.slice(1));
    });
  }
  document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();};
  addEventListener('hashchange',()=>route());
  function refreshDashboard() {if(['','#home','#journal'].includes(location.hash))route(false);}
  addEventListener('storage',e=>{if(!e.key||e.key.startsWith('rizbin.v1.'))refreshDashboard();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDashboard();});
  function onMidnight(){const next=new Date();next.setHours(24,0,1,0);setTimeout(()=>{refreshDashboard();onMidnight();},next-Date.now());}
  onMidnight();
  route(false);

  document.querySelector('#install').innerHTML=icon('down')+'نصب بازی';
})();
