'use strict';

const RizbinChallenges = (() => {
  const { esc, icon, num } = RizbinUI;

  const to64 = bytes => btoa(Array.from(bytes, n=>String.fromCharCode(n)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const stringOK = (s,n) => typeof s==='string' && s.trim().length>0 && s.length<=n;
  function decodeChallenge(code) {
    try {
      if(!/^[A-Za-z0-9_-]{1,10000}$/.test(code)) return null;
      const bytes = Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0));
      const c = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      if (!c || c.v!==1 || !stringOK(c.s,120) || !stringOK(c.q,160) || !Array.isArray(c.a) || c.a.length!==3 ||
        !c.a.every(a=>stringOK(a,64)) || new Set(c.a.map(x=>x.trim())).size!==3 || ![0,1,2].includes(c.r) || !stringOK(c.e,180) ||
        !(c.i==='' || (typeof c.i==='string' && c.i.length<=5200 && /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/=]+$/.test(c.i)))) return null;
      return c;
    } catch {return null;}
  }
  async function thumbnail(file) {
    if(!file.type.startsWith('image/') || file.size>16*1024*1024) throw Error('یک عکس کوچک‌تر از ۱۶ مگابایت انتخاب کن.');
    const url=URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src=url;
      await img.decode();
      const canvas=document.createElement('canvas');
      for (const edge of [384,280,200,140,96,64]) {
        const scale=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight));
        canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
        canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        const data=canvas.toDataURL('image/jpeg',0.65);
        if(data.length<=5200) return data;
      }
      throw Error();
    } finally {URL.revokeObjectURL(url);}
  }
  function buildForm(root, onSave) {
    root.innerHTML='<div class="narrow"><h1>من هم یکی پیدا کردم</h1><p class="intro">یک عبارت واقعی انتخاب کن و از دوستت بخواه معنی یا نتیجه‌اش را حدس بزند.</p>'+
      '<form class="panel form" id="builder"><label>عبارت روی تابلو یا رسید<input name="sign" dir="auto" required maxlength="120" placeholder="مثلاً Buy one, get one free"></label>'+
      '<label>عکس سرنخ (اختیاری)<input type="file" accept="image/*" name="photo"></label><img id="preview" class="thumb" hidden alt="پیش‌نمایش عکس همراه چالش">'+
      '<label>سؤال تو<input name="question" dir="auto" required maxlength="160" placeholder="دو تا بردارم، پول چند تا را می‌دهم؟"></label>'+
      '<fieldset><legend>سه پاسخ و یک گزینهٔ درست</legend>'+[0,1,2].map(i=>'<div class="answer-row"><input type="radio" name="right" value="'+i+'" required aria-label="گزینهٔ '+num(i+1)+' درست است"><label>گزینهٔ '+num(i+1)+'<input name="option" required maxlength="64" dir="auto"></label></div>').join('')+'</fieldset>'+
      '<label>بعد از حل، چه توضیحی نشان بدهیم؟<textarea name="explain" required maxlength="180" dir="auto"></textarea></label>'+
      '<p id="form-msg" role="status"></p><button class="primary" type="submit">'+icon('link')+'ساخت چالش</button></form></div>';
    const form=root.querySelector('form'), msg=form.querySelector('#form-msg'), preview=form.querySelector('#preview'), submit=form.querySelector('[type=submit]');
    let photo='', revision=0;
    form.elements.photo.onchange=async event=>{
      const rev=++revision, file=event.target.files[0];
      photo=''; preview.hidden=true; msg.textContent='';
      if(!file) { submit.disabled=false; return; }
      submit.disabled=true;
      try {
        const data=await thumbnail(file);
        if(rev!==revision) return;
        photo=data;preview.src=photo;preview.hidden=false;
        msg.textContent='یک نسخهٔ کوچک از عکس همراه چالش فرستاده می‌شود.';
      } catch {
        if(rev===revision) {form.elements.photo.value='';msg.textContent='این عکس خوانده نشد. یک عکس JPG یا PNG زیر ۱۶ مگابایت انتخاب کن.';}
      } finally {if(rev===revision) submit.disabled=false;}
    };
    form.onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(form);
      const c={v:1,s:data.get('sign').trim(),q:data.get('question').trim(),a:data.getAll('option').map(a=>a.trim()),r:Number(data.get('right')),e:data.get('explain').trim(),i:photo};
      const code=to64(new TextEncoder().encode(JSON.stringify(c)));
      if(!decodeChallenge(code)){msg.textContent='عبارت، سؤال و توضیح را کامل کن و سه پاسخ متفاوت بنویس.';return;}
      onSave(code);
    };
  }
  function sharedQuestion(c) {
    return '<h1>چالش یک دوست</h1><div class="panel game-panel">'+(c.i?'<img class="friend-photo" src="'+esc(c.i)+'" alt="عکس سرنخ فرستنده">':'')+
     '<div class="sign" dir="auto">'+esc(c.s)+'</div><h2 dir="auto">'+esc(c.q)+'</h2><div class="choices">'+c.a.map((a,i)=>'<button data-answer="'+i+'" dir="auto">'+esc(a)+'</button>').join('')+'</div><p role="status" class="feedback"></p><div id="after"></div></div>';
  }

  // A recipient can play the local edition by opening this one HTML file.
  function challengePage(c) {
    const choices=c.a.map((answer,i)=>{
      const feedback=i===c.r?'درست گفتی! '+c.e:'دوباره به سرنخ نگاه کن و پاسخ دیگری را امتحان کن.';
      return '<details name="answer"><summary dir="auto">'+esc(answer)+'</summary><p dir="auto">'+esc(feedback)+'</p></details>';
    }).join('');
    const photo=c.i?'<img alt="عکس سرنخ" src="'+esc(c.i)+'">':'';
    return '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>چالش ریز‌بین</title><style>body{max-width:40rem;margin:2rem auto;padding:1rem;font:1.1rem/1.8 Tahoma,sans-serif;background:#f8f7f1;color:#193e35}img{max-width:100%}details{background:white;border:1px solid #bdc9bb;border-radius:.7rem;margin:.6rem 0;padding:.7rem}summary{cursor:pointer}</style><main><h1>چالش ریز‌بین</h1>'+photo+'<p dir="auto">'+esc(c.s)+'</p><h2 dir="auto">'+esc(c.q)+'</h2><p>یک پاسخ را باز کن.</p>'+choices+'</main></html>';
  }

  return { decodeChallenge, buildForm, sharedQuestion, challengePage };
})();
