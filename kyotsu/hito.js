/* 全ゲームと 入り口で きょうつうの せってい：いま あそんでいる ひと、おとの あり・なし、「ほんとうに？」の たしかめ。
   oto.js と 各ゲームの まえに よむ */
window.Hito={
 get p(){try{return localStorage.getItem('steam-hito')=='1'?1:0}catch{return this._p||0}},
 set p(v){this._p=v;try{localStorage.setItem('steam-hito',v)}catch{}},
 get mute(){try{return localStorage.getItem('steam-oto')=='off'}catch{return!!this._m}},
 set mute(v){this._m=v;try{localStorage.setItem('steam-oto',v?'off':'on')}catch{}}};
/* けすと もどせない ボタンは 2かい おして きめる。1かいめは false を かえして、ことばだけ かえる */
Hito.sure=b=>{if(b.dataset.sure){clearTimeout(+b.dataset.sure);b.textContent=b.dataset.was;delete b.dataset.sure;return true}
 b.dataset.was=b.textContent;b.textContent='ほんとうに けす？';b.dataset.sure=setTimeout(()=>{b.textContent=b.dataset.was;delete b.dataset.sure},3000);return false};
/* 入り口の わくの 中で ひらいた ときは、名まえが 上の おびに 出ているので、せまい 画面では 見出しを はぶく */
if(window.parent!=window)document.documentElement.classList.add('in');
/* iPhone（スマホ）か iPad・パソコンかを 見わけて、html に しるしを つける。ならべかたは small.css と 入り口の CSS で きめる。
   phone=スマホの ならべかた、tate=たてむき、yoko=よこむき。iPad でも 画面を 2つに わけて ほそく した ときは phone に する */
Hito.phone=/iPhone|iPod|Android.+Mobile/.test(navigator.userAgent)||Math.min(screen.width,screen.height)<=500;
Hito.fit=()=>{const c=document.documentElement.classList,phone=Hito.phone||innerWidth<=560,yoko=phone&&innerWidth>innerHeight;
 c.toggle('phone',phone);c.toggle('yoko',yoko);c.toggle('tate',phone&&!yoko)};
Hito.fit();addEventListener('resize',Hito.fit);
/* きまりの かずで ばんの 大きさが かわる ゲームは、大きさが きまってから えがきなおす */
addEventListener('load',()=>{const b=Hito.phone&&document.querySelector('#rules.panel')&&document.querySelector('.play>.panel');if(b)new ResizeObserver(()=>dispatchEvent(new Event('resize'))).observe(b)});
/* がくしゅうの きろく：いつ、どの ゲームを、なんぷん あそんで、どの ステージを クリアしたか。見せる 画面は kyotsu/rireki.js。
   {v:1, from:きろくを はじめた 日, players:[{'2026-01-31':{koro:{t:びょう, c:[[ステージの ばんごう(0から), 0じからの ふん],…]}}}, …]} */
Hito.log=(()=>{const KEY='steam-rireki-v1',put=Storage.prototype.setItem,two=n=>String(n).padStart(2,'0');
 const day=(d=new Date())=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
 const read=()=>{try{const g=JSON.parse(localStorage.getItem(KEY));if(g?.players?.length==2)return g}catch{}return{v:1,from:day(),players:[{},{}]}};
 const write=g=>{try{put.call(localStorage,KEY,JSON.stringify(g))}catch{}};
 const add=(p,game,f)=>{const g=read(),d=g.players[p][day()]??={};f(d[game]??={t:0,c:[]});write(g)};
 /* ゲームの フォルダーの 名まえ。入り口では から */
 const base=new URL('../',document.currentScript.src).pathname,path=location.pathname;
 const game=path.startsWith(base)?path.slice(base.length).match(/^([^/]+)\//)?.[1]:'';
 if(game){
  /* クリア：ゲームが じぶんの きろくを のこす ときに、まえの きろくと くらべて ふえた ステージを 書く。
     1どに 2つ いじょう ふえるのは、古い きろくの ひっこしなので 書かない */
  const done=s=>{try{return JSON.parse(s).players.map(q=>q.done)}catch{return null}};
  Storage.prototype.setItem=function(k,v){const mine=this===localStorage&&typeof v=='string'&&v.includes('"players"'),was=mine?done(localStorage.getItem(k)):null;
   put.call(this,k,v);
   if(mine)try{done(v)?.forEach((d,p)=>{const more=d.filter(i=>!(was?.[p]||[]).includes(i));
    if(more.length==1){const n=new Date();add(p,game,q=>q.c.push([more[0],n.getHours()*60+n.getMinutes()]))}})}catch{}};
  /* じかん：画面が 見えていて、さいごに さわってから 1ぷん いないの あいだだけ かぞえる */
  const STEP=10;let touch=0;
  for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>{touch=Date.now()},{capture:true,passive:true});
  setInterval(()=>{if(!document.hidden&&Date.now()-touch<60000)add(Hito.p,game,q=>{q.t+=STEP})},STEP*1000)}
 else try{if(!localStorage.getItem(KEY))write(read())}catch{}
 return{day,read}})();
