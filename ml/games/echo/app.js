'use strict';

(() => {
  const { app, q, records, stamp, dailyIndex, bindSelect } = Practice;
  const lines=[
   ['فرصت برای فکر کردن','Could you give me a minute to think about it?','پیش از «to think» یک مکث کوتاه بگذار.'],
   ['اصلاح یک اشتباه','I thought the meeting was on Thursday, not Tuesday.','تفاوت Thursday و Tuesday را با تأکید مشخص کن.'],
   ['پیشنهاد یک مسیر','If the bus is late, we can walk to the station.','دو بخش شرط و نتیجه را جدا بشنو.'],
   ['جواب یک دعوت','That sounds lovely. Shall I bring something to share?','به تغییر آهنگ صدا از خبر به پرسش گوش بده.'],
   ['اختلاف نظر','I see what you mean, but I have a different idea.','پیش از بیان نظر متفاوت کمی مکث کن.'],
   ['درخواست تکرار','Would you mind saying that again a little more slowly?','ریتم بخش پایانی را آهسته تقلید کن.'],
   ["درخواست تکرار", "Could you repeat that, please?", "به آهنگ پرسش و تأکید درخواست گوش کنید."],
   ["هماهنگی تماس", "Let’s schedule a call to discuss this further.", "جای مکث میان پیشنهاد و دلیل تماس را پیدا کنید."],
   ["مخالفت مؤدبانه", "I see your point, but I have a different idea.", "تأکید و مکث پیش از بیان نظر دوم را تقلید کنید."],
   ["درخواست تکرار", "Pourriez-vous répéter, s’il vous plaît ?", "به آهنگ پرسش و تأکید درخواست گوش کنید."],
   ["هماهنگی تماس", "Planifions un appel pour en discuter davantage.", "جای مکث میان پیشنهاد و دلیل تماس را پیدا کنید."],
   ["مخالفت مؤدبانه", "Je comprends votre point de vue, mais j’ai une autre idée.", "تأکید و مکث پیش از بیان نظر دوم را تقلید کنید."],
   ["درخواست تکرار", "Könnten Sie das bitte wiederholen?", "به آهنگ پرسش و تأکید درخواست گوش کنید."],
   ["هماهنگی تماس", "Lassen Sie uns einen Anruf vereinbaren, um das weiter zu besprechen.", "جای مکث میان پیشنهاد و دلیل تماس را پیدا کنید."],
   ["مخالفت مؤدبانه", "Ich verstehe Ihren Standpunkt, aber ich habe eine andere Idee.", "تأکید و مکث پیش از بیان نظر دوم را تقلید کنید."]
  ];
  const languages=["en", "en", "en", "en", "en", "en", "en", "en", "en", "fr", "fr", "fr", "de", "de", "de"];
  const comparisonPrompts=[
    'مکث پیش از to think در اجرای شما زودتر بود یا در نمونه؟',
    'در کدام اجرا تفاوت دو روز هفته را واضح‌تر می‌شنوید؟',
    'مرز بین شرط و نتیجه را در هر دو اجرا کجا شنیدید؟',
    'در کدام اجرا تغییر لحن از خبر به پرسش واضح‌تر بود؟',
    'مکث پیش از بیان نظر دوم در کدام اجرا بلندتر بود؟',
    'در کدام اجرا بخش پایانیِ درخواست آرام‌تر ادا شد؟'
  ];
  const sharedPrompts=['در پایان درخواست، آهنگ صدای شما چه تفاوتی با نمونه داشت؟','پیش از توضیح هدف تماس، در کدام اجرا مکث طولانی‌تری شنیدید؟','مکث پیش از نظر مخالف را در کدام اجرا واضح‌تر شنیدید؟'];
  const log=records('echo');
  let line=dailyIndex(6), recorder,stream,timer,aborted=false;
  app.innerHTML='<section class="panel"><label>زبان نمونه<select id="language"><option value="en">انگلیسی</option><option value="fr">فرانسوی</option><option value="de">آلمانی</option></select></label><label>انتخاب جمله<select id="lesson"></select></label><p class="line" lang="en" dir="ltr" id="line"></p><p id="tip"></p><audio id="model" controls preload="metadata" aria-label="صدای نمونه"></audio><div class="row"><button class="primary" id="record">ضبط صدای من</button><button id="stop" disabled>پایان ضبط</button></div><p class="muted">هر اجرا تا ۱۵ ثانیه ضبط می‌شود و روی همین دستگاه می‌ماند.</p><p id="status" role="status"></p><div id="draft"></div></section><section class="panel"><h2>اجراهای من</h2><label class="history-filter"><input type="checkbox" id="all-recordings">نمایش ضبط‌های همهٔ جمله‌ها</label><div class="stack" id="history"></div></section>';
  const allRecordings=q('#all-recordings');
  allRecordings.checked=new URLSearchParams(location.search).get('history')==='all';
  allRecordings.onchange=list;
  function list(){
    const items=log.list().filter(e=>lines[e.line] && (allRecordings.checked || e.line===line)).sort((a,b)=>b.when-a.when);
    const history=q('#history');history.replaceChildren();
    if(!items.length){history.textContent='اولین اجرا را ضبط کن تا بعد بتوانی دو اجرا را کنار هم بشنوی.';return;}
    for(const item of items){
      const article=document.createElement('article');article.className='item';
      const name=new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(item.when);
      article.innerHTML='<h3>'+name+'</h3><audio controls preload="none" aria-label="اجرای ضبط‌شده"></audio><div class="row"><button class="compare">شنیدن نمونه و سپس اجرای من</button><button class="delete">حذف اجرا</button></div>';
      const audio=q('audio',article);audio.src=item.data;
      q('.compare',article).onclick=async()=>{
        const model=q('#model');stopPlayback();model.currentTime=0;
        model.onended=()=>{model.onended=null;audio.currentTime=0;audio.play().catch(()=>q('#status').textContent='پخش اجرای خودت را بزن.');};
        try{await model.play();}catch{q('#status').textContent='پخش نمونه در دسترس نیست.';}
      };
      q('.delete',article).onclick=()=>{if(confirm('این اجرای ضبط‌شده حذف شود؟')&&log.remove(item.id)){stopPlayback();list();}};
      const reflection=document.createElement('p');
      reflection.textContent=item.line<6?comparisonPrompts[item.line]:sharedPrompts[(item.line-6)%3];
      article.append(reflection);
      if(allRecordings.checked){
        const label=document.createElement('p');
        label.lang=languages[item.line];label.dir='ltr';label.textContent=lines[item.line][1];article.prepend(label);
        if(item.line!==line){
          const compare=q('.compare',article);compare.textContent='باز کردن جمله برای مقایسه';
          compare.onclick=()=>{
            if(q('#lesson').disabled)return;
            allRecordings.checked=false;q('#language').value=languages[item.line];
            showLanguage(languages[item.line],item.line);
          };
        }
      }
      history.append(article);
    }
  }
  function stopPlayback(){q('#model').onended=null;document.querySelectorAll('audio').forEach(a=>a.pause());}
  function show(i){
    stopPlayback();line=i;q('#line').textContent=lines[i][1];q('#tip').textContent=lines[i][2]+(i>=6?' این نمونه با گفتارساز تولید شده است.':'');
    q('#line').lang=languages[i];q('#model').src='./audio/'+String(i+1).padStart(2,'0')+'.wav';q('#status').textContent='';q('#draft').replaceChildren();list();
  }
  function release(){clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;}
  function controls(busy){q('#record').disabled=busy;q('#lesson').disabled=busy;q('#language').disabled=busy;q('#stop').disabled=!busy||recorder?.state!=='recording';}
  async function start(){
    stopPlayback();aborted=false;q('#draft').replaceChildren();controls(true);
    q('#status').textContent='در انتظار دسترسی به میکروفن…';
    try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('unsupported');
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(aborted){release();controls(false);return;}
      recorder=new MediaRecorder(stream);const chunks=[],selected=line;
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onerror=()=>{aborted=true;release();controls(false);q('#status').textContent='ضبط قطع شد. دوباره تلاش کن.';};
      recorder.onstop=async()=>{
        release();
        if(aborted){controls(false);return;}
        try{
          const blob=new Blob(chunks,{type:recorder.mimeType});
          if(!blob.size)throw Error();
          const reader=new FileReader();
          const data=await new Promise((resolve,reject)=>{reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
          if(log.save({id:stamp(),when:Date.now(),line:selected,data})){q('#status').textContent='اجرایت ذخیره شد.';list();}
          else {q('#status').textContent='برای نگه داشتن این اجرا فایلش را دانلود کن.';const a=document.createElement('a');a.className='btn';a.href=data;a.download='my-recording.'+(blob.type.includes('mp4')?'m4a':'webm');a.textContent='دانلود این اجرا';q('#draft').append(a);}
        }catch{q('#status').textContent='صدایی ثبت نشد. دوباره ضبط کن.';}
        controls(false);
      };
      recorder.start();controls(true);q('#status').textContent='در حال ضبط…';timer=setTimeout(stop,15000);
    }catch(e){release();controls(false);q('#status').textContent=e.message==='unsupported'?'برای ضبط از مرورگر دارای میکروفن در HTTPS یا localhost استفاده کن.':'میکروفن باز نشد. مجوز میکروفن و اتصال دستگاه را بررسی کن.';}
  }
  function stop(){if(recorder?.state==='recording'){q('#stop').disabled=true;recorder.stop();}}
  q('#record').onclick=start;q('#stop').onclick=stop;
  addEventListener('pagehide',()=>{aborted=true;stop();release();stopPlayback();});
  addEventListener('storage',list);
  function showLanguage(lang, selected){
    const indices=languages.map((value,i)=>value===lang?i:-1).filter(i=>i>=0);
    const first=indices.includes(selected)?selected:indices[0];
    bindSelect('#lesson',indices.map(i=>lines[i][0]+(i>=6?' · سه‌زبانه':'')),indices.indexOf(first),i=>show(indices[i]));
    show(first);
  }
  q('#language').onchange=e=>showLanguage(e.target.value);
  showLanguage('en',line);
})();
