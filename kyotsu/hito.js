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
