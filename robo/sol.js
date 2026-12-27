/* ヒントに つかう こたえの 1つ。f=まえへ r=みぎ l=ひだり w=わざ  3(…)=3かい くりかえし  *(…)=ゴールまで
   ?f(A:B)=もし まえに みちが あれば A、なければ B。「|」の うしろは わざの なかみ */
Robo.SOL=['fff','ffrff','frflff','rrffrrfff','7(f)','3(frfl)','4(3(f)r)','3(ffrfl)',
'*(frfl)','*(?f(f:r))','*(?l(lf:?f(f:r)))','*(?l(lf:?f(f:r)))','wffwfw|frfl','3(fwf)|lffrrffl','*(f?l(w:))|lffrrffl','*(?l(w:)?f(f:r))|lfrrfl',
'f3(r3(f))r4(f)','3(4(f)lf)','3(3(ffl)3(f))','f3(f4(fl)3(lf))','*(?r(r:)f)','*(?f(f:?r(r:l)))','*(?r(rf:?f(f:l)))','*(?l(l:)?f(f:r))',
'flwfww|ffflff','4(wf)|lffrrffl','l2(f)rr2(f)r3(3(f)r)rrf','3(4(fwf)w)|ffl','*(?l(w:)?f(f:r))|lfrrfl','*(?l(w:)?f(f:r))|l2(f)rr2(f)l','*(?r(w:)?f(f:l))|r2(f)ll2(f)r','*(?l(w:)?f(f:r))|l3(f)rr3(f)l'].map(s=>{
 let i=0;const list=()=>{const L=[];while(i<s.length&&!'):|'.includes(s[i])){const c=s[i++];
  if('frlw'.includes(c))L.push({k:c});
  else if(c=='?'){const q={k:'if',c:s[i]};i+=2;q.b=list();i++;q.e=list();i++;L.push(q)}
  else{i++;L.push({...(c=='*'?{k:'till'}:{k:'rep',n:+c}),b:list()});i++}}return L};
 const main=list();i++;return{main,waza:list()}});
