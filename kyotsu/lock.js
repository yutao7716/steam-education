/* はじめの 1かいだけ「あいことば」を きく。あうと、この端末が おぼえるので つぎからは きかない。
   あいことば そのものは 書いていない。LOCK は tools/lock.mjs が 書きかえる（手で なおさない）。
   画面を とじるだけの かぎで、ファイルの 中身は 暗号に していない。どの ページでも、いちばん さきに よむ */
{
const LOCK={"salt":"8mO/r94AG7HsQz5KbHnC5w==","iter":600000,"check":"NgxukPjtm/WwmjNcmJVidju5Oh6B7AcJtAowsB45GOI="};
const KEY='steam-lock',root=document.documentElement;
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* 大文字・全角・空白・ハイフンの ちがいは 気にしない（tools/lock.mjs と おなじ きまり） */
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\-‐-―ー]+/g,'');
const known=()=>{try{return localStorage.getItem(KEY)===LOCK.salt}catch{return false}};
async function ok(word){
 const S=crypto.subtle,k=await S.importKey('raw',new TextEncoder().encode(norm(word)),'PBKDF2',false,['deriveBits']);
 const raw=await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(LOCK.salt),iterations:LOCK.iter},k,256);
 return b64(await S.digest('SHA-256',raw))===LOCK.check}
if(!known()){
 root.classList.add('locked');
 const box=document.createElement('div');box.id='lock';
 box.innerHTML=`<style>
.locked body{visibility:hidden!important}
#lock{position:fixed;inset:0;z-index:2147483000;overflow:auto;display:grid;place-items:center;padding:16px;background:linear-gradient(#3fb8e6,#c8f0ef);color:#22304a;font:500 17px/1.7 "M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif}
#lock *{box-sizing:border-box}
#lock form{width:100%;max-width:440px;background:#fffaf0;border-radius:28px;padding:26px 24px 20px;text-align:center;box-shadow:0 8px 0 #1b7fae55}
#lock h1{margin:0;font-size:26px;line-height:1.3;font-weight:900;color:#22304a;text-shadow:none}
#lock p{margin:8px 0 16px}
#lock input[name=w]{width:100%;min-height:56px;padding:8px 14px;border:3px solid #22304a;border-radius:18px;background:#fff;color:inherit;font:inherit;font-size:20px;text-align:center}
#lock input:focus-visible,#lock button:focus-visible{outline:4px solid #f59a1b;outline-offset:2px}
#lock label{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px}
#lock label input{width:24px;height:24px;margin:0}
#lock button{width:100%;min-height:56px;border:0;border-radius:28px;background:#c42b1f;color:#fff;font:inherit;font-size:20px;font-weight:800;cursor:pointer}
#lock button:disabled{opacity:.6}
#lock .m{min-height:29px;margin-top:10px;font-weight:800;color:#b3261e}
</style><form><h1>あいことばを いれてね</h1><p>おうちの ひとに きいてね。<br>いれるのは、はじめの 1かいだけだよ。</p>
<input name="w" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="あいことば">
<label><input type="checkbox" name="s">もじを みせる</label><button>ひらく</button><div class="m" role="alert"></div></form>`;
 root.append(box);
 /* うしろの ゲームに ゆびや キーの そうさを つたえない */
 for(const e of['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','mousedown','mouseup','click','keydown','keyup'])box.addEventListener(e,x=>x.stopPropagation());
 const f=box.querySelector('form'),w=f.elements.w,b=box.querySelector('button'),m=box.querySelector('.m');
 f.elements.s.onchange=e=>w.type=e.target.checked?'text':'password';
 f.onsubmit=async e=>{e.preventDefault();if(b.disabled||!norm(w.value))return;
  b.disabled=true;b.textContent='しらべています…';m.textContent='';
  try{if(await ok(w.value)){try{localStorage.setItem(KEY,LOCK.salt)}catch{}box.remove();root.classList.remove('locked');return}
   m.textContent='あいことばが ちがうみたい。もういちど いれてね。'}
  catch{m.textContent='この ブラウザでは たしかめられません。Safariか Chromeで ひらいてね。'}
  b.disabled=false;b.textContent='ひらく';w.focus()};
 w.focus()}
}
