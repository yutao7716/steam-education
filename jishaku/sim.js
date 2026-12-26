/* じしゃくの けいさん。むきは 0みぎ 1した 2ひだり 3うえ（N の ほう） */
const JISHAKU={
 DX:[1,0,-1,0],DY:[0,1,0,-1],
 /* たまが つぎの かべまで すべる。ほしを ぜんぶ とって ゴールに のると とまる */
 slide(st,p,d){let{x,y,got}=p;const path=[[x,y]];for(;;){const nx=x+this.DX[d],ny=y+this.DY[d];if(nx<0||ny<0||nx>=st.w||ny>=st.rows||st.wall.includes(nx+','+ny))break;x=nx;y=ny;path.push([x,y]);
  const i=(st.star||[]).findIndex(s=>s[0]==x&&s[1]==y);if(i>=0)got|=1<<i;if(x==st.goal[0]&&y==st.goal[1]&&got==(1<<(st.star||[]).length)-1)return{x,y,got,path,ok:true}}
  return{x,y,got,path,ok:false}},
 /* いまの ばしょから いちばん みじかい すすみかた（ヒント用） */
 solve(st,p){const q=[{...p,sol:[]}],seen=new Set();for(const a of q){const k=[a.x,a.y,a.got]+'';if(seen.has(k))continue;seen.add(k);for(let d=0;d<4;d++){const n=this.slide(st,a,d),sol=[...a.sol,d];if(n.ok)return sol;if(n.path.length>1)q.push({x:n.x,y:n.y,got:n.got,sol})}}return null},
 /* その ばしょの ほういじしんの N が むく かくど（ど）。mags は [x,y,むき] */
 needle(mags,x,y){if(!mags.length)return-90;let a=0,b=0;for(const[mx,my,r]of mags)for(const q of[1,-1]){const dx=x-mx-q*.35*this.DX[r],dy=y-my-q*.35*this.DY[r],n=Math.hypot(dx,dy)**3;a+=q*dx/n;b+=q*dy/n}return Math.atan2(b,a)*180/Math.PI},
 off:(a,b)=>Math.abs(((a-b)%360+540)%360-180),
 match(st,mags){return st.show.every(([x,y])=>!mags.some(q=>q[0]==x&&q[1]==y)&&this.off(this.needle(mags,x,y),this.needle(st.mag,x,y))<12)},
 /* でんしゃ：となりと おなじ むきなら くっつく（o）、ちがえば はなれる（x） */
 joints:s=>[...s].slice(1).map((c,i)=>c==s[i]?'o':'x').join('')
};
if(typeof module!='undefined')module.exports=JISHAKU;
