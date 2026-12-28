/* がくしゅうの きろくの 画面。入り口の「きろく」ボタンで ひらく。
   日ごとの きろくは kyotsu/hito.js の Hito.log が のこした もの、ぜんぶの クリアの かずは 各ゲームの きろくから かぞえる。 */
window.Rireki=(()=>{
const CSS=`#rk{width:min(860px,calc(100% - 24px));height:calc(100% - 24px)}
#rk .rh{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:14px 20px;background:#1b6d97;color:#fff}
#rk h2{margin:0;font-size:26px;font-weight:900;line-height:1.2;flex:1 1 auto}
#rk .rh button,#rk .wk button{border-radius:18px;padding:0 16px;background:#fff;color:#22304a}
#rk .rh [aria-pressed=true]{background:#ffd23f}
#rk .bd{padding:16px 20px 26px;display:grid;gap:18px}
#rk h3{margin:0 0 8px;font-size:20px;font-weight:900;line-height:1.3}
#rk .box{background:#fff;border-radius:22px;padding:14px 16px;box-shadow:0 5px 0 #e2d5b9}
#rk .wk{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
#rk .wk b{font-size:18px;text-align:center}
#rk .wk button{background:#e6f1f7}#rk .wk button:disabled{opacity:.35;cursor:default}
#rk .sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}
#rk .sum div{text-align:center}#rk .sum dt{font-size:15px;color:#4d5a70}#rk .sum dd{margin:0;font-size:30px;font-weight:900;line-height:1.2}#rk .sum small{font-size:16px}
#rk .bars{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
#rk .bars button{background:none;padding:4px 0;border-radius:12px;display:grid;justify-items:center;font-size:15px;line-height:1.3}
#rk .bars button[aria-pressed=true]{background:#e6f1f7;box-shadow:inset 0 0 0 2px #1b6d97}
#rk .bars i{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:118px;width:100%;font-style:normal;font-weight:500;border-bottom:2px solid #c9d3da}
#rk .bars i::after{content:'';width:24px;height:var(--h);background:#2b6fd6;border-radius:4px 4px 0 0}
#rk .bars span{white-space:nowrap;font-weight:500}
#rk ul{list-style:none;margin:0;padding:0}
#rk .dy li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px;padding:8px 0;border-top:1px solid #e8dfca}
#rk .dy li:first-child{border-top:0}
#rk .dy p{margin:0;grid-column:1/-1;font-size:16px;color:#4d5a70}
#rk p.no{margin:0;color:#4d5a70}
#rk .al{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:16px 28px}
#rk .al h4{margin:0 0 4px;font-size:17px;font-weight:900}#rk .al h4 i{font-style:normal;display:inline-block;min-width:28px;text-align:center;border-radius:8px;color:#fff;margin-right:8px}
#rk .al li{display:grid;grid-template-columns:minmax(0,1fr) auto;font-size:16px;padding:3px 0}
#rk .al u{grid-column:1/-1;height:8px;border-radius:4px;background:#e6f1f7;overflow:hidden;text-decoration:none}
#rk .al u::after{content:'';display:block;height:100%;width:var(--w);background:#2b6fd6;border-radius:0 4px 4px 0}
.phone #rk{width:100%;max-width:none;height:100%;max-height:none;border-radius:0}
.phone #rk .rh{padding:8px 12px}.phone #rk h2{font-size:20px;flex-basis:auto}.phone #rk .rh button{padding:0 11px;font-size:14px;min-height:44px}
.phone #rk .bd{padding:12px;gap:12px}.phone #rk .box{padding:12px}.phone #rk .sum dd{font-size:24px}.phone #rk .sum dt{font-size:13px}.phone #rk .bars button{font-size:13px}
.phone #rk .wk b{font-size:15px}.phone #rk .wk button{padding:0 10px;font-size:14px}
.tate #rk h2{flex-basis:60%}.tate #rk .rh .p{order:3;flex:1 1 40%}`;
const YOBI='日月火水木金土',date=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const md=d=>`${d.getMonth()+1}月${d.getDate()}日`,fromKey=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)};
/* 1ぷんに ならなくても、あそんだ ときは 1ぷんに する */
const min=t=>t?Math.max(1,Math.round(t/60)):0,sum=a=>a.reduce((x,y)=>x+y,0);
const long=m=>m<60?`${m}<small>分</small>`:`${m/60|0}<small>時間</small>${m%60?`${m%60}<small>分</small>`:''}`;
const clock=m=>`${m/60|0}:${String(m%60).padStart(2,'0')}`;
let box;
return(APPS,CARS)=>{
 if(!box){document.head.insertAdjacentHTML('beforeend',`<style>${CSS}</style>`);box=document.createElement('dialog');box.id='rk';box.setAttribute('aria-label','がくしゅうの きろく');document.body.append(box)}
 const log=Hito.log.read(),today=date(new Date(),0),first=fromKey(log.from);
 const of=(p,d)=>log.players[p][Hito.log.day(d)]||{};
 let p=Hito.p,back=0,sel=today;
 const saved=k=>{try{return JSON.parse(localStorage.getItem(APPS[k].key))?.players?.[p]?.done||[]}catch{return[]}};
 function draw(){
  /* 日よう日から 土よう日までの 1しゅうかん */
  const sun=date(today,-today.getDay()-7*back),week=[0,1,2,3,4,5,6].map(i=>date(sun,i));
  const mins=week.map(d=>sum(Object.values(of(p,d)).map(q=>min(q.t)))),top=Math.max(10,...mins);
  const clears=week.map(d=>sum(Object.values(of(p,d)).map(q=>q.c.length))),days=mins.filter((m,i)=>m||clears[i]).length;
  const list=Object.entries(of(p,sel)).filter(([k])=>APPS[k]).sort((a,b)=>b[1].t-a[1].t);
  box.innerHTML=`<div class="rh"><h2>がくしゅうの きろく</h2>${[0,1].map(i=>`<button class="p" data-who="${i}" aria-pressed="${i==p}">${i+1}ばんさん</button>`).join('')}<button data-shut>とじる</button></div><div class="bd">
<section class="box"><div class="wk"><button data-w="1" ${sun<=first?'disabled':''}>◀ まえ</button><b>${back?`${md(sun)}〜${md(week[6])}`:'こんしゅう'}</b><button data-w="-1" ${back?'':'disabled'}>つぎ ▶</button></div>
<dl class="sum"><div><dt>あそんだ 日</dt><dd>${days}<small>日</small></dd></div><div><dt>あそんだ 時間</dt><dd>${long(sum(mins))}</dd></div><div><dt>クリア</dt><dd>${sum(clears)}<small>こ</small></dd></div></dl>
<div class="bars" role="group" aria-label="日ごとの あそんだ 時間">${week.map((d,i)=>`<button data-d="${i}" aria-pressed="${+d==+sel}" ${d>today?'disabled':''} aria-label="${md(d)} ${mins[i]}分 クリア${clears[i]}こ"><i style="--h:${Math.round(mins[i]/top*90)}px">${mins[i]?mins[i]+'分':''}</i><span>${YOBI[i]}</span><span>${d.getDate()}日</span></button>`).join('')}</div></section>
<section class="box"><h3>${md(sel)}（${YOBI[sel.getDay()]}）${+sel==+today?'きょう':''}</h3>${list.length?`<ul class="dy">${list.map(([k,q])=>`<li><b>${APPS[k].t}</b><span>${min(q.t)?min(q.t)+'分':''}</span><p>${q.c.length?q.c.map(([s,m])=>`ステージ${s+1} クリア（${clock(m)}）`).join('、'):'あたらしい クリアは なし'}</p></li>`).join('')}</ul>`:'<p class="no">この 日の きろくは ないよ。</p>'}</section>
<section class="box"><h3>これまでの クリア</h3><div class="al">${CARS.map(([l,n,,c,,ks])=>`<div><h4><i style="background:${c}">${l}</i>${n}</h4><ul>${ks.map(k=>{const a=APPS[k],all=a.per*a.n,d=saved(k).filter(i=>i<all).length;return`<li><span>${a.t}</span><span>${d} / ${all}</span><u style="--w:${d/all*100}%"></u></li>`}).join('')}</ul></div>`).join('')}</div></section>
<p class="no">日ごとの きろくは、${first.getFullYear()}年${md(first)}から のこしています。それより まえの クリアは「これまでの クリア」にだけ 入っています。きろくは、この きかいの 中にだけ あります。</p></div>`}
 box.onclick=e=>{if(e.target==box)return box.close();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('shut'in d)return box.close();
  if(d.who)p=+d.who;
  if(d.w){back+=+d.w;const sun=date(today,-today.getDay()-7*back);sel=back?sun:today;
   /* その しゅうで さいごに あそんだ 日を ひらく */
   for(let i=6;i>=0;i--){const q=date(sun,i);if(Object.keys(of(p,q)).length){sel=q;break}}}
  if(d.d)sel=date(today,-today.getDay()-7*back+ +d.d);
  const y=box.scrollTop,f=d.who?`[data-who="${d.who}"]`:d.w?`[data-w="${d.w}"]`:`[data-d="${d.d}"]`;draw();box.scrollTop=y;box.querySelector(f)?.focus({preventScroll:true})};
 draw();box.showModal();box.scrollTop=0}})();
