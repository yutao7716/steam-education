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
