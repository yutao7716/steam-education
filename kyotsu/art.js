/* アートの ゲームの きょうつう：キャンバスの 大きさあわせ、じょうけんの ふだ、アルバム */
/* 画面の 大きさに あわせて キャンバスを つくりなおす。かえす 数は、じっさいの ドットの はばと 高さ */
function fit(c){const r=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*r),h=Math.round(c.clientHeight*r);if(c.width!=w||c.height!=h){c.width=w;c.height=h}return[c.getContext('2d'),w,h]}
/* need は {じょうけんの なまえ: あたい}、tests は {なまえ: [ことばを つくる, しらべる]} */
const checks=(need,tests,s)=>Object.entries(need).map(([k,v])=>({t:tests[k][0](v),ok:tests[k][1](s,v)}));
const chips=a=>a.map(q=>`<li class="${q.ok?'ok':''}">${q.ok?'✓ ':''}${q.t}</li>`).join('');
/* アルバム：さくひんを 24まいまで のこす。get()=いまの さくひん（なければ null）、open(さくひん)、draw(canvas, さくひん) */
function Album({key,get,open,draw}){const MAX=24;let a=[];try{const g=JSON.parse(localStorage.getItem(key));if(Array.isArray(g))a=g}catch{}
 document.body.insertAdjacentHTML('beforeend','<dialog id="alb"><div class="top"><h2>アルバム</h2><button class="x">とじる</button></div><button id="putin">いまの さくひんを いれる</button><p role="status"></p><div id="shelf"></div></dialog>');
 const d=$('alb'),msg=d.querySelector('p');
 const store=b=>{try{localStorage.setItem(key,JSON.stringify(b));a=b;return true}catch{return false}};
 function show(){$('shelf').innerHTML=a.map((_,i)=>`<div><button class="pic" data-i="${i}" aria-label="さくひん${i+1}を ひらく"><canvas></canvas></button><button data-x="${i}">けす</button></div>`).join('');
  d.querySelectorAll('#shelf canvas').forEach((c,i)=>draw(c,a[i]));$('putin').disabled=!get()}
 d.querySelector('.x').onclick=()=>d.close();
 $('putin').onclick=()=>{const w=get();if(!w)return;const s=JSON.stringify(w);
  if(a.some(q=>JSON.stringify(q)==s))msg.textContent='この さくひんは もう はいっているよ。';
  else if(a.length>=MAX)msg.textContent=`アルバムは ${MAX}まいで いっぱい。どれか けしてね。`;
  else msg.textContent=store([JSON.parse(s),...a])?'アルバムに いれたよ！':'この きかいには もう はいらないみたい。';show()};
 $('shelf').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i){d.close();open(JSON.parse(JSON.stringify(a[b.dataset.i])));return}
  if(b.dataset.sure){store(a.filter((_,i)=>i!=b.dataset.x));msg.textContent='けしたよ。';show()}else{b.dataset.sure=1;b.textContent='ほんとうに けす？'}};
 return()=>{msg.textContent=a.length?'えを タッチすると、ひらいて つづきが かけるよ。':'まだ なにも はいって いないよ。';d.showModal();show()}}
