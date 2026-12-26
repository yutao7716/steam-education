/* はぐるま：大きさ（はんけい）1・2・3 の はぐるまが、ちょうど ふれる きょりで かみあう。
   てこ：ぼうの あなは 0〜10。おもさ×してんからの きょり で くらべる */
const MEKA={
 dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),
 mesh(a,b){return Math.abs(this.dist(a,b)-a[2]-b[2])<.01},
 hit(a,b){return this.dist(a,b)<a[2]+b[2]-.01},
 /* gears:[[x,y,r]]、0ばんが ハンドル。speed は ハンドル＝1、ぎゃくまわりは マイナス、つながって いないと 0 */
 spin(gears){const speed=gears.map((_,i)=>i?0:1),from=gears.map(()=>-1),q=[0];let jam=false;
  for(let i=0;i<q.length;i++){const a=q[i];gears.forEach((g,b)=>{if(a==b||!this.mesh(gears[a],g))return;const s=-speed[a]*gears[a][2]/g[2];
   if(!speed[b]){speed[b]=s;from[b]=a;q.push(b)}else if(Math.abs(speed[b]-s)>1e-6)jam=true})}
  return{speed,from,order:q,jam}},
 goalOk:(want,s)=>!!s&&(!want.dir||Math.sign(s)==want.dir)&&(!want.n||Math.abs(Math.abs(s)-want.n)<.01),
 /* {f してん, l にもつの いち, e おす いち, W にもつの おもさ, F おす ちから, C てつだう おもり, g その いち} → lift: あがるか, up: おす手が 1うごく とき にもつが うごく きょり */
 lever({f,l,e,W,F,C=0,g=f}){const dl=Math.abs(l-f),de=Math.abs(e-f),dg=Math.abs(g-f);return{dl,de,dg,lift:de>0&&F*de+C*dg>=W*dl,up:de?dl/de:0}}
};
if(typeof module!='undefined')module.exports=MEKA;
