/* 1まいを 120 として かぞえる（2・3・4・5・6・8・10・12 で わりきれる）。d は「dぶんの1」の ピース */
const ONE=120,size=d=>ONE/d,amount=a=>a.reduce((n,d)=>n+ONE/d,0),units=([n,d])=>n*ONE/d;
const basis=(st,i)=>st.base?.[i]||[];
/* いまの おきかたから、クリアまでに おく ピースを 1とおり さがす。[ピース, おさら] の ならび。できなければ null */
function solve(st,on){
 const kinds=Object.keys(st.tray).map(Number).sort((a,b)=>a-b),rem={};
 for(const d of kinds)rem[d]=st.tray[d]-on.flat().filter(q=>q==d).length;
 const have=on.map((a,i)=>amount(a)+amount(basis(st,i))),put=[];
 let more=st.n?st.n-on.flat().length:Infinity;if(more<0)return null;
 const goal=st.total&&units(st.total);
 function plate(i,from){
  if(i==have.length)return(!st.n||more==0)&&(!goal||have.reduce((a,b)=>a+b)==goal);
  const cap=goal?ONE:units(st.need[i]);
  if(have[i]>cap)return false;
  if(!goal&&have[i]==cap)return plate(i+1,0);
  for(let j=from;j<kinds.length;j++){const d=kinds[j];if(!rem[d]||!more||have[i]+size(d)>cap)continue;
   rem[d]--;more--;have[i]+=size(d);put.push([d,i]);
   if(plate(i,j))return true;
   rem[d]++;more++;have[i]-=size(d);put.pop()}
  return!!goal&&plate(i+1,0)}
 return plate(0,0)?put:null}
