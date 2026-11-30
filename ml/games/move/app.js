'use strict';

(() => {
  const { app, q, all, fa, records, dailyIndex, bindSelect } = Practice;
  const { positions } = ChessPositions;
  const glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
  const names={k:'شاه',q:'وزیر',r:'رخ',b:'فیل',n:'اسب',p:'پیاده'};
  const squares=Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+(8-Math.floor(i/8)));
  const log=records('move');
  let index,phase,board,from,last,feedback;
  function reset(i){
    index=i;phase=0;board={};from='';last='';feedback='';
    let n=0;for(const v of positions[i].fen.split(' ')[0].replaceAll('/','')){
      if(/\d/.test(v))n+=Number(v);else board[squares[n++]]=v;
    }draw();
  }
  function choices(){const p=positions[index];return phase===0?p.moves:phase===1?p.replies:[];}
  function attempt(m){
   const p=positions[index],options=choices();
   if(!options.includes(m)){feedback='این جابه‌جایی جزو گزینه‌های این تمرین نیست.';from='';draw();return;}
   if(m!==options[phase===0?p.correct:p.reply]){feedback=p.feedback[m];from='';draw();return;}
   const a=m.slice(0,2),b=m.slice(2);board[b]=board[a];delete board[a];from='';last=m;phase++;
   feedback=phase===1?'حرکت سفید انجام شد. حالا پاسخ سیاه را پیدا کن.':p.why;
   if(phase===2)log.save({id:p.id});draw();
  }
  function chooseSquare(square){
   if(phase===2)return;
   if(from&&choices().some(m=>m===from+square)){attempt(from+square);return;}
   if(choices().some(m=>m.startsWith(square))){from=from===square?'':square;feedback=from?'خانهٔ مقصد را انتخاب کن.':'';draw();return;}
   feedback='یکی از مهره‌هایی که در گزینه‌ها حرکت دارند انتخاب کن.';from='';draw();
  }
  function draw(){
   const p=positions[index],options=choices();
   app.innerHTML='<section class="panel"><label>موقعیت<select id="position"></select></label><div class="row between"><h2>'+(phase===0?'حرکت سفید':phase===1?'پاسخ سیاه':'هر دو حرکت را پیدا کردی')+'</h2><span class="pill">'+fa(log.list().length)+' از '+fa(positions.length)+' حل‌شده</span></div><p>'+p.hint+'</p><div class="board" aria-label="صفحهٔ شطرنج">'+squares.map((sq,i)=>{
   const piece=board[sq],side=piece&&piece===piece.toUpperCase()?'سفید':'سیاه',label=sq+' '+(piece?names[piece.toLowerCase()]+' '+side:'خالی');
   const marked=last.includes(sq)||(from&&options.includes(from+sq));
   return '<button class="square '+((i%8+Math.floor(i/8))%2?'dark ':'')+(marked?'marked ':'')+(from===sq?'selected':'')+'" data-sq="'+sq+'" aria-label="'+label+'" '+(phase===2?'disabled':'')+'><span aria-hidden="true">'+(glyph[piece]||'')+'</span><span class="coordinate">'+sq+'</span></button>';
   }).join('')+'</div><div class="row move-options">'+options.map(m=>'<button data-move="'+m+'" aria-label="از '+m.slice(0,2)+' به '+m.slice(2)+'">'+m.slice(0,2)+' → '+m.slice(2)+'</button>').join('')+'</div><p class="feedback" role="status">'+feedback+'</p>'+(phase===2?'<div class="row"><button class="primary" id="next">موقعیت بعدی</button><button id="again">بازی دوباره</button></div>':'')+'</section>';
   bindSelect('#position',positions.map(p=>p.title),index,reset);all('[data-sq]').forEach(b=>b.onclick=()=>chooseSquare(b.dataset.sq));all('[data-move]').forEach(b=>b.onclick=()=>attempt(b.dataset.move));
   if(phase===2){q('#next').onclick=()=>reset((index+1)%positions.length);q('#again').onclick=()=>reset(index);}
  }
  reset(dailyIndex(positions.length));
})();
