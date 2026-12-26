/* ひかりの すすみかた。むき 0みぎ 1した 2ひだり 3うえ。いろは あか1＋みどり2＋あお4 の たしざん（しろ＝7）
   もの: '/' '\\' かがみ、'h' 'H' はんぶん かがみ（/ と \ の むき）、'r' 'g' 'b' いろガラス、'#' かべ */
const LIGHT={
 DX:[1,0,-1,0],DY:[0,1,0,-1],
 turn:(c,d)=>c=='/'||c=='h'?3-d:d^1,
 pass:{r:1,g:2,b:4},
 /* st:{w,rows,src:[[x,y,むき,いろ]],goal:[[x,y,いろ]]}, at:Map('x,y'→もの)。かえり値 seg は [x,y,むき,いろ,じゅんばん,とちゅうで とまるか] */
 trace(st,at){const seg=[],got=st.goal.map(()=>0),seen=new Map(),q=st.src.map(([x,y,d,c])=>[x,y,d,c,0]);
  const goal=new Map(st.goal.map(([x,y],i)=>[x+','+y,i])),src=new Set(st.src.map(s=>s[0]+','+s[1]));
  for(let i=0;i<q.length;i++){const[x,y,d,c,t]=q[i],k=x+','+y+','+d,old=seen.get(k)||0;if((old|c)==old)continue;seen.set(k,old|c);
   const nx=x+this.DX[d],ny=y+this.DY[d],n=nx+','+ny,o=at.get(n),stop=nx<0||ny<0||nx>=st.w||ny>=st.rows||o=='#'||src.has(n);
   seg.push([x,y,d,c,t,stop]);if(stop)continue;
   if(goal.has(n)){got[goal.get(n)]|=c;continue}
   if(o=='/'||o=='\\')q.push([nx,ny,this.turn(o,d),c,t+1]);
   else if(o=='h'||o=='H')q.push([nx,ny,d,c,t+1],[nx,ny,this.turn(o,d),c,t+1]);
   else if(this.pass[o]){const f=c&this.pass[o];if(f)q.push([nx,ny,d,f,t+1])}
   else q.push([nx,ny,d,c,t+1])}
  return{seg,got,ok:st.goal.every((g,i)=>got[i]==g[2])}}
};
if(typeof module!='undefined')module.exports=LIGHT;
