/* ころころそうちの 動きの計算とステージ。画面からもテストからも使う */
(function(g){
const Mt=g.Matter||require('matter-js'),{Engine,Bodies,Body,Composite,Query,Events}=Mt,R=Math.PI/180;
const FLOOR=600,CUP={w:140,h:80,t:10},SIZE={ramp:[220,16],tramp:[120,22],domino:[16,84],fan:[64,64],saw:[240,14],cat:[68,68],pend:[50,50]},FAN=360,ROPE=150,THROW=13,PICK=40,HOLE=30;
/* f:動かない台 [中心x,中心y,幅,高さ,角度]  ball:たま  ball2:もう1つの たま  cup:カップの底  bell:ベル  p:使える部品の数
   star:とおり道で あつめる ほし [[x,y]]  warp:ワープ [入口x,入口y,出口x,出口y]  sol:こたえの 1つ [部品,x,y,角度]（ヒントとテスト用） */
const TL=[300,420,240,20],TR=[630,420,350,20],SLOPE=[200,250,280,16,28];
const ST=[
 {t:'さかを 1つ おこう',h:'たまが カップに はいるように、さかを うごかしてね。',l:'ものは したへ おちるよ。さかが あると、ななめに ころがるんだ。',p:{ramp:1},ball:[200,110],cup:[480,600],f:[]},
 {t:'いって もどって',h:'たなを よけて、みぎへ、それから ひだりへ。',l:'さかの むきを かえると、すすむ むきも かわるね。',p:{ramp:2},ball:[180,80],cup:[180,600],f:[[180,330,200,16]]},
 {t:'かべを こえよう',h:'いきおいを つけて、たかい かべを とびこえよう。',l:'さかが きゅうだと、たまは はやくなって とおくまで とぶよ。',p:{ramp:2},ball:[150,90],cup:[610,600],f:[[440,520,30,160]]},
 {t:'トランポリンで ジャンプ',h:'トランポリンを すこし かたむけると、ななめに とぶよ。',l:'かたむけた ほうへ はねるよ。すこしの かたむきで、とぶ ばしょが おおきく かわるね。',p:{tramp:1},ball:[200,90],cup:[680,412],f:[[680,420,220,16]]},
 {t:'ぴょん ぴょん 2かい',h:'トランポリン 2つで、おおきな かべの むこうへ。',l:'1かいめの おちる ばしょが わかると、2かいめを おく ばしょも わかるね。',p:{tramp:2},ball:[120,90],cup:[870,600],f:[[500,450,60,300]]},
 {t:'さかと ジャンプ',h:'さかで ころがして、トランポリンで たなの うえへ。',l:'ころがる うごきと はねる うごきを、じゅんばんに つなげたね。',p:{ramp:1,tramp:1},ball:[850,80],cup:[170,322],f:[[170,330,200,16]]},
 {t:'ドミノを ならべよう',h:'たまは あなに おちちゃう。ドミノを ならべて ベルを ならそう。',l:'たおれる ちからが、つぎの ドミノへ つたわっていくよ。',p:{domino:8},ball:[110,100],bell:[700,340],f:[TL,TR,SLOPE]},
 {t:'ドミノで たまを おそう',h:'さいごの ドミノで、きいろい たまを カップへ おとそう。',l:'たま、ドミノ、たま。ちからの リレーだね。',p:{domino:8},ball:[110,100],ball2:[784,394],cup:[875,600],f:[TL,TR,SLOPE]},
 {t:'さかから ドミノへ',h:'さかも じぶんで おくよ。きいろい たまを カップへ。',l:'はじめの いきおいが よわいと、さいごまで とどかないね。',p:{ramp:1,domino:8},ball:[90,110],ball2:[784,394],cup:[875,600],f:[TL,TR]},
 {t:'かぜで はこぼう',h:'せんぷうきの かぜで、おちてくる たまを よこへ。',l:'めに みえない かぜにも、ものを おす ちからが あるよ。',p:{fan:1},ball:[500,80],cup:[760,600],f:[]},
 {t:'かぜで もちあげよう',h:'ななめ うえに ふかせて、たまを たなの うえへ。',l:'かぜの ちからが おもさに かつと、うえへ うごくんだ。',p:{fan:2},ball:[200,400],cup:[600,372],f:[[600,380,220,16]]},
 {t:'そつぎょう もんだい',h:'トランポリンで だいに のせて、ドミノで きいろい たまを カップへ！',l:'おめでとう！ ためして、なおして、また ためす。それが はつめいの ひけつだよ。',p:{tramp:1,ramp:1,domino:8,fan:1},ball:[900,250],ball2:[216,394],cup:[125,600],f:[[370,420,350,20],[700,420,240,20]]},
 {t:'とうせききで とばそう',h:'まるい だいに たまが あたると、やじるしの むきへ とぶよ。かべの むこうの カップへ。',l:'とばす むきで、とぶ きょりが かわる。ななめ 45どくらいが とおくまで とぶよ。',p:{cat:1},ball:[150,120],cup:[800,600],f:[[500,520,30,160]]},
 {t:'ふりこで たまを うとう',h:'おもりを ゆびで ひっぱって、はなす たかさを きめよう。たまを カップへ。',l:'たかく ひくほど、ふりこは はやくなって、つよく あたるんだ。',p:{pend:1},ball:[420,394],cup:[680,600],f:[[370,420,200,20]]},
 {t:'ふりこと とうせきき',h:'ふりこで うった たまを、とうせききで かべの むこうへ！',l:'おめでとう！ ゆれる ちからと とばす ちからを、つなげたね。',p:{pend:1,cat:1},ball:[220,294],cup:[860,600],f:[[170,320,200,20],[620,520,30,160]]},
 {t:'じゆうに つくる',h:'すきな ぶひんで、じぶんだけの そうちを つくろう。',l:'じぶんの そうちが せいこう！ つぎは もっと とおまわりに してみよう。',p:{ramp:6,tramp:4,domino:14,fan:3,saw:2,cat:2,pend:2},ball:[100,80],cup:[880,600],f:[]}];
const More=typeof KoroMore!='undefined'?KoroMore:require('./more.js');
More.OLD.forEach((q,i)=>ST[i].sol=q);ST.splice(-1,0,...More.ST);
/* ドミノは ま下の 台の うえに 立てる */
function stand(st,x,y){let top=FLOOR;for(const[a,b,w,h,r]of st.f)if(!r&&Math.abs(x-a)<w/2&&b-h/2>=y-30&&b-h/2<top)top=b-h/2;return top-42}
function build(st,parts){
 Mt.Common._nextId=0;Mt.Common._seed=0;Body._nextCollidingGroupId=1;
 const e=Engine.create({positionIterations:10,velocityIterations:8}),fix={isStatic:true,friction:.5,restitution:.2},solid=[],add=b=>(Composite.add(e.world,b),b);
 const box=(x,y,w,h,a=0,o)=>{const b=add(Bodies.rectangle(x,y,w,h,{...fix,...o}));Body.setAngle(b,a*R);return b};
 solid.push(box(500,FLOOR+50,1400,100));for(const q of st.f)solid.push(box(...q));
 if(st.cup){const[x,y]=st.cup;box(x-CUP.w/2,y-CUP.h/2,CUP.t,CUP.h);box(x+CUP.w/2,y-CUP.h/2,CUP.t,CUP.h);box(x,y-4,CUP.w,8,0,{restitution:0})}
 const mk=([x,y])=>add(Bodies.circle(x,y,16,{friction:.05,frictionAir:.0008,restitution:.3,density:.003}));
 const ball=mk(st.ball),ball2=st.ball2?mk(st.ball2):null,fans=[],tr=[],doms=[],saws=[],cats=[],bobs=[],shots=[];
 const bodies=parts.map(p=>{const s=SIZE[p.k];
  if(p.k=='domino'){const d=add(Bodies.rectangle(p.x,p.y,s[0],s[1],{friction:.9,frictionStatic:1.5,restitution:0,density:.0008}));doms.push(d);return d}
  if(p.k=='cat'){const b=add(Bodies.circle(p.x,p.y,30,{isStatic:true,restitution:0}));b.aim=p.a*R;cats.push(b);
   return{position:b.position,angle:p.a*R,isStatic:true}}
  if(p.k=='pend'){const t=p.a*R,b=add(Bodies.circle(p.x-Math.sin(t)*ROPE,p.y+Math.cos(t)*ROPE,22,{density:.008,friction:.05,frictionAir:.001,restitution:.6}));
   add(Mt.Constraint.create({pointA:{x:p.x,y:p.y},bodyB:b,length:ROPE,stiffness:1}));bobs.push(b);
   return{position:{x:p.x,y:p.y},get angle(){return Math.atan2(p.x-b.position.x,b.position.y-p.y)},isStatic:true}}
  if(p.k=='saw'){const b=add(Bodies.rectangle(p.x,p.y,s[0],s[1],{friction:.5,density:.001,frictionAir:.02}));
   add(Mt.Constraint.create({pointA:{x:p.x,y:p.y},bodyB:b,length:0,stiffness:1}));Body.setAngle(b,p.a*R);saws.push(b);return b}
  const b=box(p.x,p.y,s[0],s[1],p.a);if(p.k=='tramp')tr.push(b);if(p.k=='fan')fans.push(b);return b});
 /* ドミノどうし・たまとは すべりやすく、台とは すべりにくく */
 const slip=v=>{for(const q of v.pairs)if(movers.includes(q.bodyA.parent)&&movers.includes(q.bodyB.parent)){q.friction=.03;q.frictionStatic=.1}};
 const got=(st.star||[]).map(()=>false),ev=[];let warped=0;
 /* ev：画面で 音を ならす ための できごと [なまえ, つよさ]。動きの 計算には つかわない */
 Events.on(e,'collisionStart',v=>{for(const q of v.pairs)for(const b of[q.bodyA,q.bodyB])if((b==ball||b==ball2)&&b.speed>3.5)ev.push(['kon',Math.min(1,b.speed/11)])});
 let n=0,calm=0,inside=0,still=0,won=false;const hops=[],movers=[ball,ball2,...doms].filter(Boolean);
 Events.on(e,'collisionStart',v=>{for(const q of v.pairs)for(const[a,b]of[[q.bodyA,q.bodyB],[q.bodyB,q.bodyA]])if(tr.includes(a)&&(b==ball||b==ball2))hops.push([a,b])});
 Events.on(e,'collisionStart',v=>{for(const q of v.pairs)for(const[a,b]of[[q.bodyA,q.bodyB],[q.bodyB,q.bodyA]])if(cats.includes(a)&&(b==ball||b==ball2))shots.push([a,b])});
 Events.on(e,'collisionStart',slip);Events.on(e,'collisionActive',slip);
 function step(){
  for(const f of fans){const c=Math.cos(f.angle),s=Math.sin(f.angle);for(const b of movers){const dx=b.position.x-f.position.x,dy=b.position.y-f.position.y,d=dx*c+dy*s,o=Math.abs(dy*c-dx*s);
   if(d>0&&d<FAN&&o<52&&!Query.ray(solid,f.position,b.position).length){const F=b.mass*.0021*(1-d/FAN*.75);b.force.x+=c*F;b.force.y+=s*F}}}
  /* かたむいた ドミノが 小さな まさつで 止まらないように、たおれる向きへ 少し 助ける */
  for(const d of doms){const a=d.angle;if(Math.abs(a)>.05&&Math.abs(a)<1.15)Body.setAngularVelocity(d,d.angularVelocity+Math.sign(a)*.0045)}
  Engine.update(e,1000/60);n++;
  for(const b of saws){const m=.55;if(Math.abs(b.angle)>m){Body.setAngle(b,Math.sign(b.angle)*m);Body.setAngularVelocity(b,0)}}
  while(hops.length){ev.push(['hop']);const[t,b]=hops.pop(),dx=b.position.x-t.position.x,dy=b.position.y-t.position.y;let nx=Math.sin(t.angle),ny=-Math.cos(t.angle);if(dx*nx+dy*ny<0){nx=-nx;ny=-ny}
   const v=b.velocity,k=v.x*nx+v.y*ny;Body.setVelocity(b,{x:v.x+(13-k)*nx,y:v.y+(13-k)*ny})}
  const g=ball2||ball;
  while(shots.length){ev.push(['shot']);const[c,b]=shots.pop();Body.setPosition(b,{x:c.position.x+Math.cos(c.aim)*48,y:c.position.y+Math.sin(c.aim)*48});Body.setVelocity(b,{x:THROW*Math.cos(c.aim),y:THROW*Math.sin(c.aim)})}
  /* ほしは どの たまで とっても よい。ワープは はやさを そのままに 出口へ */
  for(const b of ball2?[ball,ball2]:[ball]){const p=b.position;(st.star||[]).forEach(([x,y],i)=>{if(Math.hypot(p.x-x,p.y-y)<PICK&&!got[i]){got[i]=true;ev.push(['star'])}});
   if(st.warp&&Math.hypot(p.x-st.warp[0],p.y-st.warp[1])<HOLE){const v={...b.velocity};Body.setPosition(b,{x:st.warp[2],y:st.warp[3]});Body.setVelocity(b,v);warped++;ev.push(['warp'])}}
  if(st.cup){const[x,y]=st.cup,p=g.position;inside=Math.abs(p.x-x)<CUP.w/2-8&&p.y>y-CUP.h+4&&p.y<y?inside+1:0;if(inside>18&&got.every(Boolean))won=true}
  if(st.bell){const[x,y]=st.bell,near=b=>Query.point([b],{x,y}).length||b.vertices.some((v,i)=>{const w=b.vertices[(i+1)%b.vertices.length],l=(w.x-v.x)**2+(w.y-v.y)**2,u=Math.max(0,Math.min(1,((x-v.x)*(w.x-v.x)+(y-v.y)*(w.y-v.y))/l));return Math.hypot(v.x+u*(w.x-v.x)-x,v.y+u*(w.y-v.y)-y)<22});
   if(near(ball)||doms.some(d=>Math.abs(d.angle)>.25&&near(d)))won=true}
  still=movers.every(b=>b.speed<.03)&&bobs.every(b=>b.speed<.03)?still+1:0;
  /* ふりこは ゆれつづけるので、たまが 止まって しばらくしたら おわり */
  calm=bobs.length&&movers.every(b=>b.speed<.03)?calm+1:0;
  return won?'win':inside>60||still>45||calm>240||n>1300||(!ball2&&(ball.position.x<-40||ball.position.x>1040)&&!doms.length)?'end':''}
 return{step,ball,ball2,bodies,got,ev,get warped(){return warped},get n(){return n}}}
const api={ST,SIZE,HOLE,CUP,FLOOR,FAN,ROPE,stand,build};
if(typeof module!='undefined')module.exports=api;else g.Koro=api;
})(typeof window=='undefined'?globalThis:window);
