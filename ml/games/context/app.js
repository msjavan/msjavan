'use strict';

(() => {
  const { app, q, all, fa, records, dailyIndex, bindSelect, escapeHTML: esc } = Practice;
  const stories=[
   {title:'دعوت به کافه',line:'Maybe another time.',situations:[
    ['دوستت با کیف و کت کنار در ایستاده، مدام ساعتش را نگاه می‌کند. برای قهوه دعوتش می‌کنی.',[
      ['Maybe on Friday?','جمعه چطور؟','Friday works! Text me after lunch.','برای جمعه قرار می‌گذارید. پیشنهاد یک زمان دیگر با عجلهٔ امروز او جور درآمد.'],
      ['No problem. Safe trip!','اشکالی ندارد، به سلامت!','Thanks! I’ll be in touch.','با آرامش خداحافظی می‌کنید. برای قرار بعدی زمانی تعیین نشده است.']]],
    ['بعد از دومین دعوت، همکارت مکث می‌کند. پیشنهاد دیگری نمی‌دهد و نگاهش را به کارش برمی‌گرداند.',[
      ['How about tomorrow, then?','پس فردا چطور؟','Thanks, but I’d rather leave it for now.','او ترجیحش را روشن‌تر می‌گوید. تکرار دعوت در این موقعیت برایش فشار ایجاد کرد.'],
      ['Of course. See you around.','حتماً، بعداً می‌بینمت.','See you! Thanks for understanding.','گفت‌وگو راحت تمام می‌شود. به او فرصت دادی خودش دوباره موضوع را باز کند.']]]]},
   {title:'واکنش به یک ایده',line:'That’s interesting.',situations:[
    ['همکلاسی‌ات جلو می‌آید، دفترش را باز می‌کند و با کنجکاوی به طرح نگاه می‌کند.',[
      ['Want to see how it works?','می‌خواهی روشش را ببینی؟','Yes! Show me the first step.','کنجکاوی‌اش به گفت‌وگو دربارهٔ جزئیات تبدیل می‌شود.'],
      ['I can send it later.','بعداً می‌توانم برایت بفرستم.','Great, I’ll read it tonight.','او طرح را برای مطالعهٔ بعدی می‌خواهد.']]],
    ['بعد از ارائهٔ پیشنهاد، همکارت ابرو بالا می‌اندازد و پیش از حرف‌زدن مکث می‌کند.',[
      ['Which part seems uncertain?','کدام قسمت برایت مبهم است؟','I’m wondering about the cost.','ابهام او دربارهٔ هزینه روشن می‌شود. پرسش باز به او فرصت توضیح داد.'],
      ['Great, I’ll order it now.','عالی، همین الان سفارش می‌دهم.','Wait, I haven’t agreed yet.','او ناچار می‌شود فرق میان ابراز توجه و موافقت را توضیح دهد.']]]]},
   {title:'آداب مهمانی',line:'Make yourself at home.',situations:[
    ['دوست صمیمی‌ات در خانه‌اش درِ یخچال را باز می‌کند و لیوان‌ها را نشانت می‌دهد.',[
      ['May I pour myself some water?','می‌توانم برای خودم آب بریزم؟','Of course. The glasses are right here.','به دعوت او پاسخ می‌دهی و از وسایلی که نشان داده استفاده می‌کنی.'],
      ['Thanks, I’ll sit here.','ممنون، همین‌جا می‌نشینم.','Sure! I’ll bring the drinks.','میزبان خودش پذیرایی را شروع می‌کند.']]],
    ['در اولین دیدار کاری، میزبان اتاق انتظار و صندلی‌ها را نشانت می‌دهد.',[
      ['Thanks, I’ll wait here.','متشکرم، همین‌جا منتظر می‌مانم.','Please do. I’ll be right back.','در همان فضایی می‌مانی که میزبان برایت آماده کرده است.'],
      ['Can I look around the office?','می‌توانم بقیهٔ دفتر را ببینم؟','Let me check which rooms are available.','میزبان برای ورود به فضای دیگر اجازه می‌گیرد. دعوت او دربارهٔ راحت نشستن بود.']]]]}
  ];
  // Each scene has a response for tone, behaviour, and relationship respectively.
  const clues = [
    [
      ['کوتاهی پاسخ می‌تواند از کمبود وقت باشد. نگاهش به ساعت به این برداشت وزن می‌دهد.','کت و کیف در دست دارد و کنار در ایستاده؛ احتمالاً همین حالا فرصت قهوه ندارد.','دوستت را هنگام رفتن دعوت کرده‌ای. پیشنهاد زمانی دیگر به او فرصت انتخاب می‌دهد.'],
      ['پس از دعوت دوم مکث می‌کند. می‌توانی با پذیرفتن پاسخ، فشار گفت‌وگو را کمتر کنی.','نگاهش به کار برمی‌گردد و زمان دیگری پیشنهاد نمی‌کند. این دو نشانه را کنار هم بگذار.','دعوت را دوباره مطرح کرده‌ای. بهتر است فرصت بدهی دفعهٔ بعد خودش پیشنهاد دهد.']
    ],
    [
      ['واژهٔ interesting به‌تنهایی میزان علاقه را مشخص نمی‌کند. حرکت بعدی او را هم ببین.','نزدیک می‌آید و دفترش را باز می‌کند. نشان دادن اولین قدم می‌تواند پاسخ مناسبی باشد.','با همکلاسی‌ات در حال بررسی یک ایده هستید. می‌توانی بپرسی کدام بخش برایش جالب است.'],
      ['مکث پیش از پاسخ می‌تواند نشانهٔ تردید باشد. پرسیدن یک سؤال باز منظورش را روشن می‌کند.','ابرو بالا می‌اندازد. پیش از سفارش، از او بپرس کدام بخش نیاز به توضیح دارد.','برای یک پیشنهاد کاری هنوز تأیید صریحی نگرفته‌ای. توجه به ایده با قبول هزینهٔ آن فرق دارد.']
    ],
    [
      ['لحن دعوت را همراه با راهنمایی عملی میزبان بشنو؛ او خودش وسایل پذیرایی را نشان می‌دهد.','یخچال را باز می‌کند و لیوان‌ها را نشان می‌دهد. درخواست یک لیوان آب با این رفتار جور است.','در خانهٔ دوست صمیمی‌ات هستی. دربارهٔ کاری که در نظر داری می‌توانی خیلی ساده اجازه بگیری.'],
      ['حتی لحن گرم هم دامنهٔ دعوت را تعیین نمی‌کند. ببین چه فضایی را در اختیارت گذاشته است.','میزبان صندلی‌های اتاق انتظار را نشان می‌دهد. برای ورود به اتاق‌های دیگر اجازه بگیر.','اولین دیدار کاری در دفتر است. دعوت را در چارچوب همان فضای انتظار بفهم.']
    ]
  ];
  const log=records('context');let index=dailyIndex(stories.length),scene=0,chosen=null;
  function draw(){
   const story=stories[index], [setup,choices]=story.situations[scene], id=index+'-'+scene;
   app.innerHTML='<section class="panel story"><label>داستان<select id="story"></select></label><div class="row between"><h2>موقعیت '+fa(scene+1)+' از ۲</h2><span class="pill">'+fa(log.list().length)+' از ۶ موقعیت تجربه‌شده</span></div><p>'+setup+'</p><p class="line" lang="en" dir="ltr">'+story.line+'</p><audio aria-label="اجرای جمله در این موقعیت" src="audio/0'+(index*2+scene+1)+'.wav" controls></audio>'+
   (chosen===null?'<h3>تو چه می‌گویی؟</h3><div class="stack">'+choices.map(([en,fa],i)=>'<button class="choice" data-choice="'+i+'"><bdi lang="en">'+esc(en)+'</bdi><br><small>'+fa+'</small></button>').join('')+'</div>':
   '<div class="item"><h3>پاسخ تو</h3><p dir="ltr" lang="en">'+choices[chosen][0]+'</p><h3>او می‌گوید</h3><p class="line" dir="ltr" lang="en">'+choices[chosen][2]+'</p><p class="feedback">'+choices[chosen][3]+'</p></div><div class="row"><button id="again">جواب دیگر را امتحان کن</button><button class="primary" id="next">'+(scene===0?'همین جمله در موقعیت دوم':'داستان بعد')+'</button></div>')+'</section>';
   bindSelect('#story',stories.map(s=>s.title),index,i=>{index=i;scene=0;chosen=null;draw();});
   all('[data-choice]').forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.choice);log.save({id});draw();});
   if(chosen!==null){
     const prompt=document.createElement('fieldset');
     prompt.innerHTML='<legend>کدام نشانه روی برداشتت اثر گذاشت؟</legend><div class="row"><button>مکث یا لحن</button><button>رفتار گوینده</button><button>رابطه و موقعیت</button></div><p role="status"></p>';
     q('#again').parentElement.before(prompt);
     for (const [signal,button] of [...prompt.querySelectorAll('button')].entries()) button.onclick=()=>{
       for (const option of prompt.querySelectorAll('button')) option.setAttribute('aria-pressed',String(option===button));
       prompt.querySelector('p').textContent=clues[index][scene][signal];
     };
     q('#again').onclick=()=>{chosen=null;draw();};q('#next').onclick=()=>{if(scene===0)scene=1;else{index=(index+1)%stories.length;scene=0;}chosen=null;draw();};}
  }
  draw();
})();
