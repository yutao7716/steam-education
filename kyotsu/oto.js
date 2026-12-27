/* こうかおん。音の ファイルは つかわず、その場で 音を つくる。
   Oto.goal() のように よぶ。さいしょに 画面を さわるまでは ならない（ブラウザの きまり） */
window.Oto=(()=>{
 let ac,out;const last={};
 const wake=()=>{try{
  if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination)}
  if(ac.state!='running')ac.resume()?.catch?.(()=>{})}catch{}};
 /* iPad は ゆびを はなした ときに 音を ゆるすので、どちらも 見る */
 for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});
 /* f から g の 高さへ うつる 音を、at びょう あとに len びょう */
 function note(type,f,at,len,vol,g=f){const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(g!=f)o.frequency.exponentialRampToValueAtTime(g,t+len);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(v).connect(out);o.start(t);o.stop(t+len+.02)}
 /* ザーッ という 音。f は 音の あかるさ */
 function noise(at,len,vol,f,g=f){const t=ac.currentTime+at,n=Math.ceil(ac.sampleRate*len),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const s=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain();s.buffer=b;q.type='bandpass';q.Q.value=.8;q.frequency.setValueAtTime(f,t);if(g!=f)q.frequency.exponentialRampToValueAtTime(g,t+len);
  v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(q).connect(v).connect(out);s.start(t)}
 const DO=523.25,up=n=>DO*2**(n/12),FIVE=[0,2,4,7,9];
 const S={
  /* けっか */
  goal(d=0){[0,4,7,12].forEach((n,i)=>note('triangle',up(n),d+i*.1,i==3?.75:.24,.24));[4,7].forEach(n=>note('triangle',up(n),d+.3,.7,.11));[24,28,31].forEach((n,i)=>note('sine',up(n),d+.42+i*.07,.4,.06))},
  rank(){[[0,0],[0,.14],[0,.28],[7,.42],[4,.68],[7,.84],[12,1]].forEach(([n,t],i)=>note('triangle',up(n),t,i==6?1.1:.24,.24));[4,7].forEach(n=>note('triangle',up(n),1,1,.12));[24,26,28,31,36].forEach((n,i)=>note('sine',up(n),1.1+i*.08,.45,.06))},
  yay(){[7,12].forEach((n,i)=>note('triangle',up(n),i*.12,i?.5:.2,.2))},
  miss(){note('triangle',330,0,.22,.2,294);note('triangle',262,.2,.42,.2,208)},
  /* うごき */
  start(){note('triangle',392,0,.24,.24,784)},
  bell(){[1,2.76,5.4].forEach((k,i)=>note('sine',1320*k,0,1/(i+1),.2/(i+1)))},
  cup(){note('triangle',620,0,.14,.4,300);note('sine',1240,.05,.14,.2,1000)},
  kon(v=1){note('triangle',460,0,.1,.42*v,230)},
  hop(){note('triangle',260,0,.32,.36,820)},
  shot(){note('square',260,0,.22,.12,980);noise(0,.2,.3,900,3000)},
  tick(i=0){note('triangle',up(FIVE[i%5]+12*(i/5%3|0)),0,.16,.26)},
  star(){[19,24,31].forEach((n,i)=>note('sine',up(n),i*.06,.3,.13))},
  warp(){note('sine',900,0,.2,.15,220);note('sine',220,.18,.24,.15,1100)},
  step(){note('triangle',523,0,.07,.15,440)},
  swap(){note('triangle',392,0,.1,.16);note('triangle',523,.09,.14,.16)},
  snap(){note('square',700,0,.05,.07,300);note('sine',240,.01,.13,.28,130)},
  splash(){noise(0,.5,.34,1500,400);note('sine',500,.12,.16,.1,900)},
  slide(){noise(0,.32,.4,700,2200)},
  beam(){[0,4,7,11,14].forEach((n,i)=>note('sine',up(n+12),i*.07,.25,.08))},
  poki(){noise(0,.1,.7,2400);note('square',420,0,.13,.15,140)},
  bump(){note('triangle',300,0,.24,.5,110);noise(0,.09,.4,700)},
  fall(){note('sine',880,0,.5,.24,220)},
  engine(){note('sawtooth',130,0,.7,.13,330)}};
 const api={};
 for(const k in S)api[k]=x=>{try{if(!ac||window.Hito?.mute)return;const now=performance.now();
  /* おなじ 音が かさなりすぎないように する。まだ おきて いなければ、すぐ おきた ときだけ ならす */
  if(now-(last[k]??-99)<45)return;last[k]=now;
  if(ac.state=='running')S[k](x);else ac.resume().then(()=>{if(performance.now()-now<400)S[k](x)}).catch(()=>{})}catch{}};
 return api})();
