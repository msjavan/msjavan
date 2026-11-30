'use strict';
(() => {
  const {app,q,fa} = Practice;
  const reports=[
    {name:'دفترسازی باران', rows:[[800,1000],[600,880],[200,120],[20,20]]},
    {name:'کارگاه سرو', rows:[[1200,1440],[900,1200],[300,240],[60,60]]}
  ];
  const labels=['درآمد فروش','کل هزینه‌ها','سود خالص','میانگین موزون تعداد سهام'];
  const digits=s=>s.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/٫/g,'.').trim();
  let index=0;
  function draw(){
    const report=reports[index], rows=report.rows;
    app.innerHTML='<section class="panel"><h2>گزارش فرضی '+report.name+'</h2><p>مبالغ به میلیون تومان و تعداد سهام به میلیون سهم است. شرکت فقط سهام عادی دارد.</p><table class="report-table"><thead><tr><th>سطر گزارش</th><th>سال قبل</th><th>امسال</th></tr></thead><tbody>'+rows.map(([a,b],i)=>'<tr><th scope="row">'+labels[i]+'</th><td>'+fa(a)+'</td><td>'+fa(b)+'</td></tr>').join('')+'</tbody></table><form></form><p role="status" class="feedback"></p></section>';
    const form=q('form'), feedback=q('.feedback');
    form.innerHTML='<h3>از ستون امسال استخراج کنید</h3>'+[0,2,3].map(i=>'<label>'+labels[i]+'<input required inputmode="decimal" dir="ltr" name="row'+i+'"></label>').join('')+'<label>سود هر سهم (تومان)<input name="eps" required inputmode="decimal" dir="ltr"></label><button class="primary">بررسی اعداد</button>';
    function mark(i){q('tbody').rows[i].classList.add('evidence');}
    form.onsubmit=e=>{
      e.preventDefault(); q('tbody').querySelectorAll('tr').forEach(tr=>tr.classList.remove('evidence'));
      for(const i of [0,2,3]){
        const field=form.elements['row'+i], value=digits(field.value);
        if(!value || Number(value)!==rows[i][1]){mark(i);feedback.textContent='ستون امسالِ سطر «'+labels[i]+'» را دوباره بخوانید.';field.focus();return;}
      }
      if(Number(digits(form.elements.eps.value))!==rows[2][1]/rows[3][1]){
        mark(2);mark(3);feedback.textContent='سود خالص امسال را بر تعداد سهام همان سال تقسیم کنید.';return;
      }
      form.innerHTML='<h3>فروش بیشتر شده است. چرا سود کمتر شده؟</h3><label>با اشاره به یک سطر توضیح دهید<textarea required maxlength="500" dir="auto"></textarea></label><button class="primary">مقایسه با گزارش</button>';
      feedback.textContent='سود هر سهم امسال '+fa(rows[2][1]/rows[3][1])+' تومان است.';
      form.onsubmit=ev=>{
        ev.preventDefault();if(!q('textarea').value.trim()){feedback.textContent='یک دلیل کوتاه با اشاره به درآمد یا هزینه بنویسید.';q('textarea').focus();return;}
        mark(0);mark(1);mark(2);
        feedback.textContent='مقایسه کنید: فروش '+fa(rows[0][1]-rows[0][0])+' میلیون تومان و هزینه‌ها '+fa(rows[1][1]-rows[1][0])+' میلیون تومان افزایش یافته‌اند. همین اختلاف سود خالص را '+fa(rows[2][0]-rows[2][1])+' میلیون تومان کم کرده است.';
        form.querySelector('button').remove();q('textarea').readOnly=true;
        const next=document.createElement('button');next.type='button';next.textContent='گزارش بعدی';next.onclick=()=>{index=(index+1)%reports.length;draw();};feedback.after(next);
      };
    };
  }
  draw();
})();
