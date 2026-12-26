/* もしも ロボット。ロボットは かってに まえへ すすみ、ゆかの いろや かべを 見て「きまり」どおりに まがる。
   ちず: . ゆか  # かべ  r b y いろの ゆか  p にもつ  s スイッチ  G ゴール  > v < ^ スタート（むき）
   きまり: f まっすぐ  r みぎ  l ひだり  u うしろ。キーは いろ（r b y）か w（まえが かべ）。
   r0 r1 の ように すうじが つくと、にもつが ない・ある（スイッチが きえている・ついている）で べつの きまりに なる */
const MOSHI={
 DX:[1,0,-1,0],DY:[0,1,0,-1],TURN:{f:0,r:1,u:2,l:3},
 /* かえり値 log は 1コマずつの ようす {x,y,d(ふえつづける むき),s,k(つかった きまり)}、end は win wall loop empty */
 run(map,rules){let x,y,d;map.forEach((r,j)=>[...r].forEach((c,i)=>{const k='>v<^'.indexOf(c);if(k>=0){x=i;y=j;d=k}}));
  const at=(i,j)=>map[j]?.[i]??'#',log=[],seen=new Set(),need=map.some(r=>r.includes('p'));let s=0,took=false;
  const put=k=>log.push({x,y,d,s,k});put();
  for(;;){const c=at(x,y);
   if(c=='p'&&!took){took=true;s=1;put()}else if(c=='s'){s^=1;put()}
   if(c=='G')return{log,end:need&&!took?'empty':'win'};
   const k=c+s in rules?c+s:c;if('rby'.includes(c)&&k in rules){d+=this.TURN[rules[k]];put(k)}
   for(let n=0;at(x+this.DX[d%4],y+this.DY[d%4])=='#';n++){const t=this.TURN[rules.w||'f'];if(!t||n>3)return{log,end:'wall'};d+=t;put('w')}
   const id=[x,y,d%4,s,took].join();if(seen.has(id))return{log,end:'loop'};seen.add(id);
   x+=this.DX[d%4];y+=this.DY[d%4];put()}},
 ok:(maps,rules)=>maps.every(m=>MOSHI.run(m,rules).end=='win')
};
if(typeof module!='undefined')module.exports=MOSHI;
