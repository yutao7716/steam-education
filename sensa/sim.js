/* じどう うんてん カーの うごき。みちは なめらかな せん、くるまは 4つの センサー（左くさ・右くさ・まえ・くらさ）だけで はしる。
   せってい: L R くさを 見つけた ときの ハンドル（r みぎ / l ひだり / n なし）、pw まがる つよさ1〜5、sp はやさ1〜5、cv まがる ときの はやさ1〜5、
   ds ブレーキの きょり1〜5、rd あかしんごう / gr あおしんごう（stop / go）、li くらい とき（on / off）、cat 生きものを 見つけた とき（stop / go） */
const CAR={
 W:1000,H:600,HW:46,DT:1/60,V:[0,50,85,120,160,205],A:170,
 dist:n=>n*32,
 base:{L:'r',R:'l',pw:3,sp:3,cv:0,ds:3,rd:'stop',gr:'go',li:'on',cat:'stop'},
 /* 点の ならびを なめらかに つないで、10ごとの 点に する */
 road(pts){const raw=[],P=i=>pts[Math.max(0,Math.min(pts.length-1,i))];
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<40;k++){const t=k/40,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);raw.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}
  raw.push(pts.at(-1));const out=[raw[0]];let left=10;
  for(let i=1;i<raw.length;i++){let[a,b]=[raw[i-1],raw[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(l>=left){const f=left/l;a=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];out.push(a);l-=left;left=10}left-=l}
  return out},
 /* みちの まんなかからの きょりを 5ごとの マスに 入れておく */
 field(rd){const w=241,h=161,f=new Float32Array(w*h).fill(999);for(const[x,y]of rd){const cx=Math.round(x/5)+20,cy=Math.round(y/5)+20;for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){const u=cx+i,v=cy+j;if(u<0||v<0||u>=w||v>=h)continue;const d=Math.hypot((u-20)*5-x,(v-20)*5-y);if(d<f[v*w+u])f[v*w+u]=d}}
  return(x,y)=>{const u=Math.round(x/5)+20,v=Math.round(y/5)+20;return u<0||v<0||u>=w||v>=h?999:f[v*w+u]}},
 course(st){const rd=CAR.road(st.road);return{rd,off:CAR.field(rd),len:(rd.length-1)*10}},
 red:(g,t)=>(t+(g.p||0))%(g.r+g.g)<g.r,
 /* 生きものは w びょう まって、c びょうで よこぎる。かえり値 -1〜1（みちの まんなかが 0）。みちに いないときは null */
 cross(g,t){const u=(t+(g.p||0))%(g.w+g.c);return u<g.w?null:(u-g.w)/g.c*2-1},
 lead:(g,t)=>g.at+(g.v*Math.max(0,t))-(g.stop?g.v*Math.max(0,Math.min(g.stop[1],t-g.stop[0])):0),
 start(st,c){const a=c.rd[0],b=c.rd[1];return{x:a[0],y:a[1],a:Math.atan2(b[1]-a[1],b[0]-a[0]),v:0,t:0,i:0,on:{},end:null}},
 step(st,c,o,w){const{rd,off}=c,D=CAR.DT;w.t+=D;
  let bi=w.i,bd=1e9;for(let i=Math.max(0,w.i-3);i<Math.min(rd.length,w.i+7);i++){const d=Math.hypot(rd[i][0]-w.x,rd[i][1]-w.y);if(d<bd){bd=d;bi=i}}w.i=bi;const s=bi*10,dark=(st.dark||[]).some(([a,b])=>s>=a&&s<=b),see=!dark||o.li=='on';
  const eye=k=>{const a=w.a+k*.62;return off(w.x+Math.cos(a)*34,w.y+Math.sin(a)*34)>CAR.HW};
  const l=see&&eye(-1),r=see&&eye(1);let turn=0;const T={r:1,l:-1,n:0};if(l)turn+=T[o.L];if(r)turn+=T[o.R];
  const bend=l||r;w.near=bend?.45:Math.max(0,(w.near||0)-D);
  /* まえに あるもの：gap は くるまの まえから */
  let gap=1e9,who='';const nose=s+22,far=CAR.dist(o.ds);const seeing=(g,n)=>{if(g>-6&&g<gap&&g<far){gap=g;who=n}};
  for(const g of st.sig||[]){const red=CAR.red(g,w.t),q=g.at-nose;if((red?o.rd:o.gr)=='stop')seeing(q,'sig');if(red&&q<0&&q>-22&&w.v>5&&(w.pg??1)>=0){w.end='red';w.on={};return w}w.pg=q}
  for(const g of st.cats||[]){const z=CAR.cross(g,w.t);if(z==null)continue;const q=g.at-nose;if(o.cat=='stop')seeing(q-14,'cat');if(Math.abs(z)<.6&&q<8&&q>-44){w.end='cat';return w}}
  if(st.lead){const q=CAR.lead(st.lead,w.t)-44-s;if(q<0){w.end='bump';return w}seeing(q,'lead')}
  if(st.park){const q=c.len-nose;if(q<=0){w.end='wall';return w}seeing(q,'park')}
  const max=CAR.V[o.cv&&w.near>0?Math.min(o.cv,o.sp):o.sp],goal=who?0:max,A=who?CAR.A*(st.rain?.5:1):CAR.A;
  w.v+=Math.max(-A*D,Math.min(150*D,goal-w.v));if(w.v<1&&!goal)w.v=0;
  w.a+=turn*o.pw*.62*D*(w.v>8?1:0);w.x+=Math.cos(w.a)*w.v*D;w.y+=Math.sin(w.a)*w.v*D;w.on={l,r,who,dark,brake:!!who};
  if(off(w.x,w.y)>CAR.HW+4){w.end='off';return w}
  if(st.park){if(!w.v&&w.t>1&&who=='park'){const q=c.len-nose;w.gap=q;w.end=q>=st.park[0]&&q<=st.park[1]?'win':q>st.park[1]?'far':'close'}}
  else if(s>=c.len-30)w.end='win';
  /* きけんな きまりの まま、たまたま とおれただけ なら クリアに しない */
  if(w.end=='win'&&(st.sig&&o.rd=='go'||st.cats&&o.cat=='go'))w.end='luck';
  if(!w.end&&w.t>st.time)w.end='time';return w},
 run(st,c,o){const w=CAR.start(st,c);while(!w.end)CAR.step(st,c,o,w);return w}
};
if(typeof module!='undefined')module.exports=CAR;
