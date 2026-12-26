/* はしづくり：てんと てんを ぼうで むすんだ「トラス」の つりあいを とく。
   みちは 1マスごとに つながった ゆか（こわれない）。ぼうは はしで くるくる まわるので、しかくは つぶれ、さんかくは つぶれない。
   ぼうの かたさを ならべた しきを 1かい ときほぐし、のりものの いちごとに かさねあわせて、それぞれの ぼうの 力を だす */
const HASHI={
 /* cap: たえられる 力、k: かたさ、len: いちばん ながい ながさ、pull: ひっぱる 力だけ うけられる */
 KIND:{w:{name:'きの ぼう',cap:10,k:1000,len:2.3},s:{name:'てつの ぼう',cap:26,k:3000,len:2.3},r:{name:'ロープ',cap:16,k:1500,len:9,pull:true}},
 /* のりもの：[うしろへの ずれ, おもさ] が タイヤの 1くみ */
 CAR:{kuruma:{name:'くるま',a:[[0,4],[.6,4]]},bus:{name:'バス',a:[[0,7],[.9,7]]},truck:{name:'トラック',a:[[0,6],[.8,8],[1.2,8]]},train:{name:'きかんしゃ',a:[[0,6],[.5,6],[1.1,6],[1.6,6],[2.1,6]]}},
 id:(x,y)=>x+','+y,
 nodes(st){const N=new Map(),fix=[],add=(x,y,f)=>{const k=this.id(x,y),o=N.get(k);N.set(k,{x,y,fix:f||!!o?.fix})};
  for(let x=0;x<=st.span;x++){add(x,0,x==0||x==st.span);for(let y=1;y<=(st.up||0);y++)add(x,-y);if(x&&x<st.span)for(let y=1;y<=(st.dn||0);y++)add(x,y)}
  for(let y=1;y<=(st.wall||0);y++){add(0,y,true);add(st.span,y,true)}
  if(st.tower){add(0,-st.tower,true);add(st.span,-st.tower,true)}
  for(const[x,y]of st.rock||[])add(x,y,true);
  for(const k of st.no||[])N.delete(k);
  return N},
 /* 'w0,0>1,-1 …' ⇔ [{a,b,k}] */
 parse:s=>s?s.split(' ').map(t=>{const[a,b]=t.slice(1).split('>');return{k:t[0],a,b}}):[],
 text:q=>q.map(e=>e.k+e.a+'>'+e.b).join(' '),
 same:(e,a,b)=>e.a==a&&e.b==b||e.a==b&&e.b==a,
 /* その ぼうを おけない りゆう。おけるときは '' */
 why(N,a,b,k){const p=N.get(a),q=N.get(b),dx=q.x-p.x,dy=q.y-p.y;
  if(!p.y&&!q.y&&Math.abs(dx)==1)return'road';if(p.fix&&q.fix)return'ground';if(Math.hypot(dx,dy)>this.KIND[k].len)return'long';
  for(const[i,n]of N)if(i!=a&&i!=b&&Math.abs((n.x-p.x)*dy-(n.y-p.y)*dx)<1e-9&&(n.x-p.x)*(n.x-q.x)+(n.y-p.y)*(n.y-q.y)<0)return'through';
  return''},
 /* 1つの かたちを とく。solve(おもさ) は {u: てんの うごき, f: ぼうの 力(＋は ひっぱり)} */
 frame(st,N,sticks){const all=[...Array.from({length:st.span},(_,x)=>({k:'road',a:this.id(x,0),b:this.id(x+1,0)})),...sticks],ix=new Map();
  for(const e of all)for(const i of[e.a,e.b])if(!N.get(i).fix&&!ix.has(i))ix.set(i,ix.size*2);
  const n=ix.size*2,A=Array.from({length:n},()=>new Float64Array(n));for(let i=0;i<n;i++)A[i][i]=1e-3;
  const geo=all.map(e=>{const p=N.get(e.a),q=N.get(e.b),L=Math.hypot(q.x-p.x,q.y-p.y),c=(q.x-p.x)/L,s=(q.y-p.y)/L,k=(e.k=='road'?3000:this.KIND[e.k].k)/L,i=ix.get(e.a),j=ix.get(e.b);
   const v=[];if(i!=null)v.push([i,-c],[i+1,-s]);if(j!=null)v.push([j,c],[j+1,s]);for(const[r,x]of v)for(const[t,y]of v)A[r][t]+=k*x*y;return{v,k}});
  for(let j=0;j<n;j++){for(let k=0;k<j;k++){const l=A[j][k];if(l)for(let i=j;i<n;i++)A[i][j]-=A[i][k]*l}const d=Math.sqrt(Math.max(A[j][j],1e-9));for(let i=j;i<n;i++)A[i][j]/=d}
  const memo={},unit=x=>memo[x]??=(()=>{const b=new Float64Array(n),i0=ix.get(this.id(x,0));if(i0==null)return{u:b,f:geo.map(()=>0)};b[i0+1]=1;
   for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=A[i][k]*b[k];b[i]=s/A[i][i]}
   for(let i=n-1;i>=0;i--){let s=b[i];for(let k=i+1;k<n;k++)s-=A[k][i]*b[k];b[i]=s/A[i][i]}
   return{u:b,f:geo.map(g=>g.k*g.v.reduce((s,[r,x])=>s+b[r]*x,0))}})();
  return P=>{const u=new Float64Array(n),f=all.map(()=>0);P.forEach((p,x)=>{if(!p)return;const r=unit(x);for(let i=0;i<n;i++)u[i]+=p*r.u[i];r.f.forEach((v,i)=>f[i]+=p*v)});
   let big=0;for(const v of u)big=Math.max(big,Math.abs(v));
   return{big,f:f.slice(st.span),u:i=>{const k=ix.get(i);return k==null?[0,0]:[u[k],u[k+1]]}}}},
 load(st,x){const P=Array(st.span+1).fill(0);for(const[d,w]of this.CAR[st.car].a){const p=x-d;if(p<=0||p>=st.span)continue;const i=Math.floor(p);P[i]+=w*(1-p+i);P[i+1]+=w*(p-i)}return P},
 /* のりものを はしから はしまで はしらせる。steps は 1コマごとの {x,f,u,snap}、fall は おちた コマ */
 run(st,sticks,dx=.1){const N=this.nodes(st),end=st.span+Math.max(...this.CAR[st.car].a.map(a=>a[0])),memo=new Map(),gone=new Set(),steps=[];let most=0,mostAt=-1;
  const solve=(P)=>{const off=new Set(gone);for(let t=0;t<12;t++){const live=sticks.map((_,i)=>i).filter(i=>!off.has(i)),key=live.join();
    if(!memo.has(key))memo.set(key,this.frame(st,N,live.map(i=>sticks[i])));const r=memo.get(key)(P),slack=live.filter((i,j)=>this.KIND[sticks[i].k].pull&&r.f[j]<-1e-6);
    if(!slack.length||r.big>.6){const f=sticks.map(()=>0);live.forEach((i,j)=>f[i]=r.f[j]);return{big:r.big,f,u:r.u}}slack.forEach(i=>off.add(i))}
   return{big:9,f:sticks.map(()=>0),u:()=>[0,0]}};
  for(let i=0;i*dx<=end+1e-9;i++){const x=i*dx,P=this.load(st,x),snap=[];
   for(;;){const r=solve(P),rate=r.f.map((v,j)=>Math.abs(v)/this.KIND[sticks[j].k].cap),w=rate.reduce((b,v,j)=>v>(rate[b]??0)?j:b,-1);
    if(r.big>.6){steps.push({x,f:r.f,u:()=>[0,0],snap});return{ok:false,steps,gone,snapped:gone.size>0,most,mostAt}}
    if(w>=0&&rate[w]>1+1e-6){gone.add(w);snap.push(w);most=Math.max(most,rate[w]);continue}
    if(w>=0&&rate[w]>most){most=rate[w];mostAt=w}
    steps.push({x,f:r.f,u:r.u,snap});break}}
  return{ok:true,steps,gone,snapped:gone.size>0,most,mostAt}}
};
if(typeof module!='undefined')module.exports=HASHI;
