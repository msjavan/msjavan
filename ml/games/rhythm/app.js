'use strict';

(() => {
  const { app, q, fa, records, bindSelect } = Practice;
  const patterns=[
   ['چهار قدم برابر',[0,1,2,3]],['دو کوتاه، دو بلند',[0,.5,1,2,3]],['یک مکث در میانه',[0,1,3,4]],
   ['ضربِ بین دو قدم',[0,1,1.5,2.5,3]],['جفت‌های کوتاه',[0,.5,1.5,2,3,3.5]],['پاسخ ریتم',[0,1,1.5,3,3.5,4]]
  ];
  const store=records('rhythm');
  let index=0,bpm=90,ctx,modelNodes=[],timer,pulseTimers=[],mode='idle',taps=[],startTime=0,session=0;
  app.innerHTML='<section class="panel"><div class="cols"><label>الگوی ریتم<select id="pattern"></select></label><label>سرعت<select id="speed"><option value="70">آرام · ۷۰ ضرب در دقیقه</option><option value="90" selected>متوسط · ۹۰ ضرب در دقیقه</option><option value="115">تند · ۱۱۵ ضرب در دقیقه</option></select></label></div><div class="actions"><button id="listen" class="primary">شنیدن الگو</button><button id="begin">شروع اجرای من</button><button id="finish" disabled>پایان اجرا</button></div><button class="pad" id="pad" disabled>اینجا ضرب بگیر</button><p id="status" aria-live="polite"></p><div id="results" class="timeline"></div><p id="best" class="muted"></p></section>';
  let interval=null;
  let previousError=null;
  const fullPattern=()=>patterns[index][1].map(beat=>beat*60000/bpm);
  function expected(){
    const beats=fullPattern();
    return interval===null ? beats : [0, beats[interval+1]-beats[interval]];
  }
  const bestId=()=>index+'-'+bpm;
  function best(){const r=store.read(bestId());q('#best').textContent=r?'بهترین اجرای تو در این سرعت · '+fa(r.score)+' از ۱۰۰':'';}
  function stopSounds(){
    clearTimeout(timer);pulseTimers.forEach(clearTimeout);pulseTimers=[];
    modelNodes.forEach(o=>{try{o.stop();}catch{}});modelNodes=[];q('#pad').classList.remove('beat');
  }
  function controls(){
   q('#begin').disabled=mode==='tap';q('#listen').disabled=mode==='listen';q('#finish').disabled=mode!=='tap';q('#pad').disabled=mode!=='tap';
  }
  function reset(){session++;stopSounds();mode='idle';taps=[];q('#results').replaceChildren();q('#status').textContent='اول الگو را بشنو. زمان اجرا از اولین ضرب تو حساب می‌شود.';controls();best();}
  function tick(when,frequency) {
   const osc=ctx.createOscillator(),gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);
   osc.frequency.value=frequency;gain.gain.setValueAtTime(.001,when);gain.gain.exponentialRampToValueAtTime(.22,when+.006);gain.gain.exponentialRampToValueAtTime(.001,when+.085);
   osc.start(when);osc.stop(when+.09);osc.onended=()=>{osc.disconnect();gain.disconnect();};return osc;
  }
  async function listen(){
   reset();mode='listen';controls();const token=session;
   try{
    ctx??=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();if(session!==token)return;
    const when=ctx.currentTime+.12, offsets=expected();
    offsets.forEach((ms,i)=>{modelNodes.push(tick(when+ms/1000,i===0?770:555));
      pulseTimers.push(setTimeout(()=>q('#pad').classList.add('beat'),120+ms),setTimeout(()=>q('#pad').classList.remove('beat'),220+ms));
    });
    q('#status').textContent='در حال پخش '+fa(offsets.length)+' ضرب…';
    timer=setTimeout(()=>{mode='idle';controls();q('#status').textContent='اکنون «شروع اجرای من» را بزن.';},offsets.at(-1)+280);
   }catch{reset();q('#status').textContent='پخش صدا در این مرورگر باز نشد. مجوز صدا را بررسی کن.';}
  }
  function begin(){reset();mode='tap';controls();q('#pad').focus();q('#status').textContent='با لمس دکمه یا کلید فاصله، '+fa(expected().length)+' ضرب بزن.';}
  function tap(){
   if(mode!=='tap')return;const now=performance.now();
   if(!taps.length){startTime=now;timer=setTimeout(finish,expected().at(-1)*2+1800);}
   taps.push(now-startTime);q('#status').textContent='ضرب '+fa(taps.length)+' از '+fa(expected().length);
   if(taps.length===expected().length)finish();
  }
  function finish(){
   if(mode!=='tap')return;clearTimeout(timer);mode='idle';controls();
   if(!taps.length){q('#status').textContent='ضربی ثبت نشد. دوباره شروع کن.';return;}
   const target=expected(),extent=Math.max(target.at(-1),taps.at(-1),1);
   const track=(values,cls)=>'<div class="track '+cls+'" aria-hidden="true">'+values.map(t=>'<i style="left:'+100*t/extent+'%"></i>').join('')+'</div>';
   const errors=taps.slice(1).map((t,i)=>Math.round(t-target[i+1]));
   const tolerance=60000/bpm*.7;
   const loss=errors.reduce((s,e)=>s+Math.min(1,Math.abs(e)/tolerance),0)+(target.length-taps.length);
   const score=Math.max(0,Math.round(100*(1-loss/(target.length-1))));
   q('#status').textContent='امتیاز این اجرا · '+fa(score)+' از ۱۰۰';
   q('#results').innerHTML='<h2>مقایسهٔ زمان ضرب‌ها</h2><p>الگو</p>'+track(target,'')+'<p>اجرای تو</p>'+track(taps,'actual')+
    '<p class="muted">اولین ضرب مبنای مقایسه است.</p><div>'+target.slice(1).map((_,i)=>'<div>ضرب '+fa(i+2)+' · '+(i>=errors.length?'ثبت نشد':Math.abs(errors[i])<=25?'هم‌زمان':fa(Math.abs(errors[i]))+' میلی‌ثانیه '+(errors[i]<0?'زودتر':'دیرتر'))+'</div>').join('')+'</div>';
   if(interval===null&&taps.length===target.length&&score>(store.read(bestId())?.score??-1)){store.save({id:bestId(),score});}best();
   if(taps.length>=2){
     const gaps=taps.slice(1).map((t,i)=>Math.round(t-taps[i]-(target[i+1]-target[i])));
     const worst=gaps.reduce((i,e,j)=>Math.abs(e)>Math.abs(gaps[i])?j:i,0);
     const beat=(interval??worst)+1;
     const delta=gaps[worst];
     const coaching=document.createElement('p');
     coaching.textContent='فاصلهٔ ضرب '+fa(beat)+' تا '+fa(beat+1)+' را '+(Math.abs(delta)<=25?'با همین زمان نگه دارید.':delta>0?'کوتاه‌تر کنید.':'بلندتر کنید.');
     q('#results').append(coaching);
     if(interval!==null&&previousError!==null){
       const comparison=document.createElement('p');
       comparison.textContent='اختلاف این فاصله با الگو: دفعهٔ قبل '+fa(previousError)+'، این بار '+fa(Math.abs(delta))+' میلی‌ثانیه.';
       q('#results').append(comparison);
     }
     const retry=document.createElement('button');retry.textContent='شنیدن و تکرار همین دو ضرب';
     retry.onclick=()=>{interval=beat-1;previousError=Math.abs(delta);q('#whole').hidden=false;listen();};
     q('#results').append(retry);
   }
  }
  const whole=document.createElement('button');whole.id='whole';whole.textContent='بازگشت به الگوی کامل';whole.hidden=true;
  q('#begin').parentElement.append(whole);
  function fullReset(){interval=null;previousError=null;whole.hidden=true;reset();}
  whole.onclick=fullReset;
  bindSelect('#pattern',patterns.map(p=>p[0]),index,i=>{index=i;fullReset();});q('#speed').onchange=e=>{bpm=Number(e.target.value);fullReset();};
  q('#listen').onclick=listen;q('#begin').onclick=begin;q('#finish').onclick=finish;
  q('#pad').onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();tap();}};
  q('#pad').onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)tap();}};
  q('#pad').onclick=e=>{if(e.detail===0)tap();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode!=='idle')reset();});reset();
})();
