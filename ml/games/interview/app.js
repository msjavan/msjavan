'use strict';
(() => {
  const {app, q, fa, escapeHTML:esc, records} = Practice;
  const sessions = records('interview');
  const rounds = [
    ['Tell me about a problem your team faced.', 'یک مشکل مشخص را معرفی کنید.', 'Two customers received different answers about delivery times.'],
    ['What did you personally do?', 'کاری را که خودتان انجام دادید توضیح دهید.', 'I compared our emails and wrote a shared reply with a clear delivery date.'],
    ['What changed as a result?', 'با یک نشانهٔ قابل مشاهده نتیجه را توضیح دهید.', 'The next week, both customers confirmed their dates without a second email.']
  ];
  const state = sessions.read('practice') || {id:'practice', step:0, answers:['','',''], checks:[false,false]};
  function draw() {
    const step = state.step;
    if (step === rounds.length) {
      app.innerHTML = '<section class="panel"><h2>پاسخ‌های شما و یک نمونه</h2>' + rounds.map(([prompt,,sample],i) =>
        '<article class="item"><h3 lang="en" dir="ltr">'+prompt+'</h3><p dir="auto">'+esc(state.answers[i])+'</p><strong>نمونه</strong><p lang="en" dir="ltr">'+sample+'</p></article>'
      ).join('') + '<fieldset><legend>در جواب‌هایتان چه چیزی روشن است؟</legend></fieldset><button id="revise">بازنویسی پاسخ‌ها</button></section>';
      ['نقش خودم را با یک مثال مشخص کرده‌ام.','نشانه‌ای از نتیجه آورده‌ام.'].forEach((text,i) => {
        const label = document.createElement('label');
        const check = document.createElement('input');
        check.type='checkbox'; check.checked=state.checks[i];
        check.onchange=()=>{state.checks[i]=check.checked;sessions.save(state);};
        label.append(check,text); q('fieldset').append(label);
      });
      q('#revise').onclick=()=>{state.step=0;sessions.save(state);draw();};
      return;
    }
    const [prompt,tip] = rounds[step];
    app.innerHTML='<section class="panel"><p>پرسش '+fa(step+1)+' از ۳</p><h2 lang="en" dir="ltr">'+prompt+'</h2><form><label>'+tip+'<textarea required maxlength="800" dir="auto" name="answer"></textarea></label><p>به انگلیسی پاسخ دهید. پیش‌نویس روی همین دستگاه نگه‌داری می‌شود.</p><div class="row"><button class="primary">'+(step===2?'مقایسه با نمونه':'پرسش بعدی')+'</button></div></form></section>';
    const input=q('textarea');
    input.value=state.answers[step];
    input.oninput=()=>{input.setCustomValidity('');state.answers[step]=input.value;sessions.save(state);};
    if (step>0) {
      const back=document.createElement('button');back.type='button';back.textContent='پرسش قبلی';
      back.onclick=()=>{state.step--;sessions.save(state);draw();}; q('.row').append(back);
    }
    q('form').onsubmit=e=>{
      e.preventDefault();
      if (!input.value.trim()) {input.setCustomValidity('یک پاسخ کوتاه بنویسید.');input.reportValidity();return;}
      state.answers[step]=input.value.trim();state.step++;sessions.save(state);draw();
      const heading=q('h2');heading.tabIndex=-1;heading.focus();
    };
  }
  draw();
})();
