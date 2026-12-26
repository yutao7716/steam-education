/* かっしゃ：ひもは はじ（start）から かっしゃを じゅんに とおって、手（hand）まで つづく。
   T は てんじょうに ついた かっしゃ、B は にもつに ついた かっしゃ。start は c（てんじょう）か l（にもつ）。
   hand は d（ゆかで したへ ひく）、u（たかい だいで うえへ ひく）、o（にもつの うえに のって ひく）、w（おもりを つるす）。
   にもつと てんじょうの あいだの ひもの 本数が n。いる 力は おもさ÷n、ひく ながさは たかさ×n に なる */
const KASSHA={
 /* それぞれの ひもが にもつを ささえる(1)、したへ ひいてしまう(-1)、かんけい ない(0) */
 strands(start,seq,hand){const side=[start=='l',...seq.map(k=>k[0]=='B'),hand=='o'],free=hand=='d'||hand=='w',last=side.length-1;
  return side.slice(1).map((b,i)=>i+1==last&&free?(side[i]?-1:0):+(b!=side[i]))},
 calc(st,{start,seq,F}){const s=this.strands(start,seq,st.hand),n=s.reduce((a,b)=>a+b,0),W=st.W+(st.pw||0)*seq.filter(k=>k[0]=='B').length,
  need=n>0?W/n:Infinity,pull=n*(st.H||0),lift=F>=need-1e-9;
  return{s,n,W,need,pull,lift,ok:n>0&&(st.hand=='w'?Math.abs(F-need)<1e-9:lift&&(!st.rope||pull<=st.rope))}}
};
if(typeof module!='undefined')module.exports=KASSHA;
