/* あいことばの かぎ。ゲームの 中身は 暗号に してあり、正しい あいことばから 作った かぎでしか ひらけない。
   あいことばは どこにも 書いていない（tools/lock-data.mjs で 暗号に する）。
   方式は AES-256-GCM と PBKDF2-SHA256。かぎは 端末が おぼえるので、いれるのは はじめの 1かいだけ */
window.SteamLock=(()=>{
const DATA=new URL('../data/',document.currentScript.src).href,STORE='steam_tokkyu_lock';
const enc=new TextEncoder(),dec=new TextDecoder(),root=document.documentElement;
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* 大文字・全角・空白・ハイフンの ちがいは 気にしない（tools/lock-data.mjs と おなじ きまり） */
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\-‐-―ー]+/g,'');
let info=null,key=null,wait=null;
const saved=()=>{try{return JSON.parse(localStorage.getItem(STORE))}catch{return null}};
const forget=()=>{try{localStorage.removeItem(STORE)}catch{}};
/* つながらない ときは 'net'、あいことばが ちがう ときは 'key' の エラーに する */
async function get(name,opt){let r;try{r=await fetch(DATA+name,opt);if(r.ok)return await r.arrayBuffer()}catch{}throw new Error('net')}
async function load(){if(!info)info=JSON.parse(dec.decode(await get('lock.json',{cache:'no-cache'})));return info}
const useKey=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
async function derive(word){const m=await crypto.subtle.importKey('raw',enc.encode(norm(word)),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(info.salt),iterations:info.iterations},m,256))}
async function open(name,k){const d=new Uint8Array(await get(name+'.enc?v='+info.files[name]));
 try{return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12),additionalData:enc.encode(name)},k,d.slice(12)))}catch{throw new Error('key')}}

const R=(a,b)=>`<ruby>${a}<rt>${b}</rt></ruby>`;
const SAY={key:`${R('合言葉','あいことば')}がちがうみたい。もう${R('一度','いちど')}${R('入','い')}れてね。`,
 net:`${R('通信','つうしん')}できません。Wi-Fiをたしかめて、もう${R('一度','いちど')}おしてね。`,
 old:`このブラウザではひらけません。おうちの${R('人','ひと')}に${R('聞','き')}いてね。`};
const CSS=`#lock{visibility:visible;position:fixed;inset:0;z-index:2147483000;overflow:auto;display:grid;place-items:center;padding:16px;background:linear-gradient(#3fb8e6,#c8f0ef);color:#22304a;font:500 17px/1.9 "M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif}
#lock *{box-sizing:border-box}
#lock form{width:100%;max-width:440px;background:#fffaf0;border-radius:28px;padding:26px 24px 20px;text-align:center;box-shadow:0 8px 0 #1b7fae55}
#lock h1{margin:0;font-size:26px;line-height:1.6;font-weight:900;color:#22304a;text-shadow:none}
#lock p{margin:4px 0 16px}
#lock rt{font-size:.5em}
#lock input[name=w]{width:100%;min-height:56px;padding:8px 14px;border:3px solid #22304a;border-radius:18px;background:#fff;color:inherit;font:inherit;font-size:20px;text-align:center}
#lock input:focus-visible,#lock button:focus-visible{outline:4px solid #f59a1b;outline-offset:2px}
#lock label{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px}
#lock label input{width:24px;height:24px;margin:0}
#lock button{width:100%;min-height:56px;border:0;border-radius:28px;background:#c42b1f;color:#fff;font:inherit;font-size:20px;font-weight:800;cursor:pointer}
#lock button:disabled{opacity:.6}
#lock .m{min-height:33px;margin-top:10px;font-weight:800;color:#b3261e}
#lock.again h1,#lock.again p,#lock.again label,#lock.again input{display:none}`;

/* again: あいことばは もう とおっていて、通信だけ やりなおす 画面 */
function screen(again,go){return new Promise((done,fail)=>{
 const box=document.createElement('div');box.id='lock';box.className=again?'again':'';
 box.innerHTML=`<style>${CSS}</style><form><h1>${R('合言葉','あいことば')}を${R('入','い')}れてね</h1>
<p>おうちの${R('人','ひと')}に${R('聞','き')}いてね。<br>${R('入','い')}れるのは、はじめの1${R('回','かい')}だけだよ。</p>
<input name="w" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="合言葉">
<label><input type="checkbox" name="s"><span>${R('文字','もじ')}を${R('見','み')}せる</span></label>
<button>${again?'もう'+R('一度','いちど'):'ひらく'}</button><div class="m" role="alert">${again?SAY.net:''}</div></form>`;
 (document.body||root).append(box);
 const f=box.querySelector('form'),w=f.elements.w,b=box.querySelector('button'),m=box.querySelector('.m'),was=b.innerHTML;
 f.elements.s.onchange=e=>w.type=e.target.checked?'text':'password';
 f.onsubmit=async e=>{e.preventDefault();if(b.disabled||!again&&!norm(w.value))return;
  b.disabled=true;b.textContent='しらべています…';m.textContent='';
  try{const v=await go(w.value);box.remove();done(v)}
  catch(x){if(again&&x.message!='net'){box.remove();fail(x);return}
   m.innerHTML=SAY[x.message]||SAY.old;b.disabled=false;b.innerHTML=was;if(!again)w.focus()}};
 if(!again)w.focus()})}
/* 通信の エラーだけは、つながるまで やりなおしの 画面を 出す */
const retry=async f=>{try{return await f()}catch(e){if(e.message!='net')throw e;return screen(true,f)}};

const ask=()=>screen(false,async word=>{await load();const raw=await derive(word),k=await useKey(raw);await open(info.check,k);
 try{localStorage.setItem(STORE,JSON.stringify({salt:info.salt,key:b64(raw)}))}catch{}return k});
/* すでに とおった 端末では すぐ 終わる。ちがう あいことばに 変わっていたら ききなおす */
function unlock(){return wait??=(async()=>{const s=saved();
 if(s){await retry(load);if(s.salt==info.salt)try{return key=await useKey(bytes(s.key))}catch{}forget()}
 return key=await ask()})()}
async function text(name){await unlock();
 try{return await retry(()=>open(name,key))}
 catch(e){if(e.message!='key')throw e;forget();key=await ask();return retry(()=>open(name,key))}}
/* ゲームの ページ：中身を ひらいて、この ページと 入れかえる */
async function page(name){const html=await text(name);document.open();document.write(html);document.close()}
return{unlock,text,page,known:()=>!!saved()}})();
