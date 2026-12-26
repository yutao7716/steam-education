/* ならべかえ とっきゅう。q は 左（きかんしゃの となり）からの ばんごう。ゴールは 1,2,3…
   adj となりと いれかえ / any すきな 2つ / flip 左から k 両を ひっくりかえす / yard ひきこみせん / hide くらべて さがす / net いれかえ きかい */
const NARABE={
 sorted:q=>q.every((v,i)=>v==i+1),
 swap(q,a,b){const r=[...q];[r[a],r[b]]=[r[b],r[a]];return r},
 flip:(q,k)=>[...q.slice(0,k).reverse(),...q.slice(k)],
 /* のこりの 手で いちばん みじかい こたえ。{n:回数, a:[さいしょの 1手]} */
 best(type,q){const n=q.length;
  if(type=='adj'){let c=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)c+=q[i]>q[j];const i=q.findIndex((v,i)=>v>q[i+1]);return{n:c,a:c?[i,i+1]:null}}
  if(type=='any'){let c=0,a=null,r=[...q];for(let i=0;i<n;i++)while(r[i]!=i+1){a??=[i,r[i]-1];r=this.swap(r,i,r[i]-1);c++}return{n:c,a}}
  const seen=new Map([[q.join(),null]]);let L=[q];for(let d=0;L.length;d++){const N=[];for(const p of L){if(this.sorted(p))return{n:d,a:seen.get(p.join())};
   for(let k=2;k<=n;k++){const r=this.flip(p,k),s=r.join();if(!seen.has(s)){seen.set(s,seen.get(p.join())||[k]);N.push(r)}}}L=N}return null},
 /* ひきこみせん。w:{in:[左が さき],side:[[…うえが さいご]],out:[]}。手は ['in',せん] か ['out',せん] */
 yardStart:st=>({in:[...st.q],side:Array.from({length:st.side},()=>[]),out:[]}),
 yardMove(w,[t,k],cap){const v={in:[...w.in],side:w.side.map(s=>[...s]),out:[...w.out]};
  if(t=='in'){if(!v.in.length||v.side[k].length>=cap)return null;v.side[k].push(v.in.shift())}
  else{if(!v.side[k].length)return null;v.out.push(v.side[k].pop())}return v},
 yardOk:w=>w.out.every((v,i)=>v==i+1),
 yardSolve(w,cap,seen=new Set()){if(!this.yardOk(w))return null;if(!w.in.length&&w.side.every(s=>!s.length))return[];const id=JSON.stringify(w);if(seen.has(id))return null;seen.add(id);
  for(const t of['out','in'])for(let k=0;k<w.side.length;k++){const v=this.yardMove(w,[t,k],cap),r=v&&this.yardSolve(v,cap,seen);if(r)return[[t,k],...r]}return null},
 /* くらべた きろく [[おもい,かるい],…] から a が b より おもいと わかるか */
 knows(log,a,b){const go=[a],seen=new Set(go);while(go.length){const x=go.pop();for(const[p,q]of log)if(p==x&&!seen.has(q)){if(q==b)return true;seen.add(q);go.push(q)}}return false},
 /* いれかえ きかい。at は Set('列,行')：行と 行+1 を くらべて、小さい ほうを うえへ */
 netRun(q,at,cols){const r=[[...q]];for(let c=0;c<cols;c++){const p=[...r[c]];for(let g=0;g<p.length-1;g++)if(at.has(c+','+g)&&p[g]>p[g+1])[p[g],p[g+1]]=[p[g+1],p[g]];r.push(p)}return r},
 perms(n){return n<2?[[1]]:this.perms(n-1).flatMap(p=>Array.from({length:n},(_,i)=>[...p.slice(0,i),n,...p.slice(i)]))},
 netTests(st){return st.tests||this.perms(st.n)}
};
if(typeof module!='undefined')module.exports=NARABE;
