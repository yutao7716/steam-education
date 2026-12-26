/* ---- つみき ---- h[y][x] は その ばしょの たかさ。y=0 が まえ（てまえ）、x=0 が ひだり */
const parse=s=>s.split('/').reverse().map(r=>[...r].map(Number));
const total=h=>h.flat().reduce((a,b)=>a+b,0);
/* f まえから（ひだり→みぎ）、s みぎから（てまえ→おく）は れつごとの たかさ。t うえからは あるか ないか */
const VIEW={f:h=>h[0].map((_,x)=>Math.max(...h.map(r=>r[x]))),s:h=>h.map(r=>Math.max(...r)),t:h=>h.map(r=>r.map(v=>+!!v))};
const same=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
/* ---- てんかいず ---- 5×5 の マス。c は マスの ばんごう（よこ x＋たて y×5） */
const G=5,xy=c=>[c%G,c/G|0];
const near4=c=>{const[x,y]=xy(c);return[x<G-1&&c+1,y<G-1&&c+G,x>0&&c-1,y>0&&c-G].map(v=>v===false?-1:v)};
/* '#' の 絵を 5×5 の まんなかに おく。'.' は からっぽ。もじは marks に のこす */
function parseNet(s){const r=s.split('/'),w=Math.max(...r.map(q=>q.length)),ox=(G-w)>>1,oy=(G-r.length)>>1,cells=[],marks={};
 r.forEach((q,y)=>[...q].forEach((ch,x)=>{if(ch=='.')return;const c=(y+oy)*G+x+ox;cells.push(c);if(ch!='#')marks[c]=ch}));return{cells,marks}}
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,p,b,q)=>a.map((v,i)=>v*p+b[i]*q);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* いちばん まんなかの めんを ゆかに して、つながった めんを t×90ど おりまげる。めん→{o かど, u よこ, v たて, n うちがわの むき} */
function fold(cells,t){if(!cells.length)return{};
 const mid=[0,1].map(i=>cells.reduce((a,c)=>a+xy(c)[i],0)/cells.length),far=c=>Math.hypot(xy(c)[0]-mid[0],xy(c)[1]-mid[1]);
 const root=[...cells].sort((a,b)=>far(a)-far(b)||a-b)[0],C=Math.cos(t*Math.PI/2),S=Math.sin(t*Math.PI/2);
 const out={[root]:{o:[...xy(root),0],u:[1,0,0],v:[0,1,0],n:[0,0,1]}},q=[root];
 while(q.length){const c=q.shift(),{o,u,v,n}=out[c];near4(c).forEach((d,i)=>{if(!cells.includes(d)||out[d])return;let p;
  if(i==0)p={o:add(o,u),u:mix(u,C,n,S),v};
  if(i==1)p={o:add(o,v),u,v:mix(v,C,n,S)};
  if(i==2){const e=mix(u,-C,n,S);p={o:add(o,e),u:e.map(k=>-k),v}}
  if(i==3){const e=mix(v,-C,n,S);p={o:add(o,e),u,v:e.map(k=>-k)}}
  p.n=cross(p.u,p.v);out[d]=p;q.push(d)})}
 return out}
const faces=cells=>Object.fromEntries(Object.entries(fold(cells,1)).map(([c,f])=>[c,f.n.map(v=>Math.round(v)||0)]));
const joined=cells=>Object.keys(fold(cells,0)).length==cells.length;
const closes=cells=>cells.length==6&&joined(cells)&&new Set(Object.values(faces(cells)).map(String)).size==6;
/* むかいあう めん */
const opposite=(cells,c)=>{const f=faces(cells),k=String(f[c].map(v=>-v||0));return+Object.keys(f).find(d=>String(f[d])==k)};
/* あと なんまいか おいて はこに する おきかたを 1つ さがす */
function finish(cells){if(cells.length==6)return closes(cells)?[]:null;
 const seen=new Set();
 for(const c of cells)for(const d of near4(c)){if(d<0||cells.includes(d)||seen.has(d))continue;seen.add(d);const r=finish([...cells,d]);if(r)return[d,...r]}
 return null}
/* まわしたり うらがえしたり して おなじに なる かたちは、おなじ なまえに する。はこに なる ものは ぜんぶで 11しゅるい */
function shape(cells){let p=cells.map(xy),best=null;
 for(let i=0;i<8;i++){p=p.map(([x,y])=>[-y,x]);if(i==4)p=p.map(([x,y])=>[-x,y]);
  const a=Math.min(...p.map(q=>q[0])),b=Math.min(...p.map(q=>q[1])),s=p.map(([x,y])=>`${x-a}${y-b}`).sort().join(' ');if(best==null||s<best)best=s}
 return best}
