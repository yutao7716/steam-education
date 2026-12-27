/* きょうつうの わく：ステージえらび、2人ぶんの きろく、メッセージ、ゆびで ひっぱる そうさ。
   stages は 3の ばいすうの ステージ＋さいごに「じゆうに つくる」。ステージは {t:なまえ, h:せつめい, l:クリアの ことば} を もつ。
   world:[なまえ, せつめい] が ある ステージは、はじめから えらべて、その上に 見出しが つく（ランクの 1つめに つける） */
const $=i=>document.getElementById(i);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function Shell({key,title,ranks,stages,go}){
 const FREE=stages.length-1,fresh=()=>({m:0,done:[],work:{}});
 let A={v:1,n:FREE,p:0,players:[fresh(),fresh()]};
 try{const g=JSON.parse(localStorage.getItem(key));if(g?.players?.length==2){A=g;
  /* ステージが ふえて「じゆうに つくる」の ばんごうが かわったら、作品も うつす（n が ない きろくは 12ステージの ころ） */
  const was=g.n??12;if(was!=FREE)for(const q of g.players){if(q.work[was]){q.work[FREE]=q.work[was];delete q.work[was]}if(q.m==was)q.m=FREE}g.n=FREE}}catch{}
 A.p=Hito.p;
 let P=A.players[A.p];
 document.querySelector('main').insertAdjacentHTML('afterbegin',`<header><h1>${title}</h1><div id="who"></div><button id="open">ステージを えらぶ</button></header><div class="now"><p id="goal"></p><div id="dots"></div></div>`);
 document.querySelector('.play').insertAdjacentHTML('afterend','<div id="say" role="status"><b></b><span></span><button id="next" hidden>つぎへ</button></div>');
 document.body.insertAdjacentHTML('beforeend',`<dialog id="mapd"><div class="top"><h2>ステージを えらぶ</h2><button class="x" id="shut">とじる</button></div><div id="ranks"></div><div class="free"><button data-m="${FREE}">じゆうに つくる</button></div></dialog>`);
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(A))}catch{}};
 const open=i=>i==FREE||i==0||!!stages[i].world||P.done.includes(i)||P.done.includes(i-1);
 const all=k=>[0,1,2].every(j=>P.done.includes(k*3+j));
 const say=(t,d='',on=false,next=false)=>{$('say').className=on?'on':'';$('say').children[0].textContent=t;$('say').children[1].textContent=d;$('next').hidden=!next};
 function head(){const m=P.m,k=m/3|0,btn=i=>`<button data-m="${i}" class="${P.done.includes(i)?'done':''}" aria-pressed="${i==m}" aria-label="ステージ${i+1}" ${open(i)?'':'disabled'}>${i+1}</button>`;
  $('dots').innerHTML=m<FREE?[0,1,2].map(i=>btn(k*3+i)).join(''):'';
  $('goal').innerHTML=(m<FREE?`ランク${k+1}　ステージ${m+1}　`:'')+`${stages[m].t}<small>${stages[m].h}</small>`;
  $('who').innerHTML=[0,1].map(i=>`<button data-p="${i}" aria-pressed="${i==A.p}">${i+1}ばんさん</button>`).join('');
  $('ranks').innerHTML=ranks.map((r,i)=>(stages[i*3].world?`<h3 class="world">${stages[i*3].world[0]}<small>${stages[i*3].world[1]}</small></h3>`:'')+`<section class="rank"><b>ランク${i+1}　${r}${all(i)?'　★':''}</b><div>${[0,1,2].map(j=>btn(i*3+j)).join('')}</div></section>`).join('')}
 /* ひらいた ときに もう できていても、音は ならさない */
 let quiet=false;
 function start(m){P.m=m;save();head();quiet=true;try{go(m,P.work[m])}finally{quiet=false}if(P.done.includes(m))say(`ステージ${m+1} クリアずみ`,stages[m].l,true,true)}
 $('open').onclick=()=>{$('mapd').showModal();$('ranks').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'})};$('shut').onclick=()=>$('mapd').close();
 document.addEventListener('click',e=>{const m=e.target.closest('button[data-m]');if(m){$('mapd').close();start(+m.dataset.m);return}
  const p=e.target.closest('button[data-p]');if(p){Hito.p=A.p=+p.dataset.p;P=A.players[A.p];start(P.m)}});
 $('next').onclick=()=>start(Math.min(P.m+1,FREE));
 return{FREE,say,
  /* けっかの 音つき：yay=うまくいった、miss=もう いちど */
  yay(...a){if(!quiet)window.Oto?.yay();say(...a)},miss(...a){if(!quiet)window.Oto?.miss();say(...a)},
  start:()=>start(P.m),
  keep(w){P.work[P.m]=w;save()},
  /* 「もどす」では もどらないので、つくったものが あるときは たしかめる */
  reset(){if(P.work[P.m]&&!Hito.sure($('clear')))return;delete P.work[P.m];start(P.m)},
  clear(){const first=!P.done.includes(P.m),k=P.m/3|0;if(first)P.done.push(P.m);save();head();if(!quiet)first&&all(k)?window.Oto?.rank():window.Oto?.goal();
   say(first&&all(k)?`ランク${k+1} クリア！ バッジを ゲット！`:`ステージ${P.m+1} クリア！`,stages[P.m].l,true,true)}}
}
/* tray の ボタンを タッチしたら tap(ボタン)、ひっぱって はなしたら drop(ボタン, イベント) */
function pickable(tray,tap,drop){let d=null;
 const end=()=>{d?.g?.remove();const q=d;d=null;return q};
 tray.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&e.isPrimary)d={b,x:e.clientX,y:e.clientY,g:null}});
 addEventListener('pointermove',e=>{if(!d||!e.isPrimary)return;
  if(!d.g&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>12){d.g=document.createElement('div');d.g.className='ghost';const s=d.b.querySelector('svg');if(s)d.g.append(s.cloneNode(true));document.body.append(d.g)}
  if(d.g){d.g.style.left=e.clientX+'px';d.g.style.top=e.clientY+'px'}});
 addEventListener('pointerup',e=>{if(!e.isPrimary)return;const q=end();if(q?.g)drop(q.b,e);else if(q)tap(q.b)});
 addEventListener('pointercancel',end);
 tray.addEventListener('keydown',e=>{const b=e.target.closest('button');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tap(b)}})}
const svgPoint=(svg,e)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
const inside=(el,e)=>{const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
