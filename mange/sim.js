/* まんげきょうの けいさん。k=かがみで できる くりかえしの かず、mir=かがみ（false なら まわすだけ）。
   おてほんの かけらは「わ・ばしょ・かたち・いろ・むき」の 5もじ。わは 0:まんなか 1〜3、ばしょは 1まわりを 4k に わけた ばんごう。
   むきは 45どずつ、外むきが 0 */
const KALE={PER:{m:1,s:1,d:2,h:4,t:8,k:8},R:[0,34,61,86],
 parse(s){return s?s.split(' ').map(c=>({r:+c[0],j:+c[1],s:c[2],c:c[3],o:(+c[4]||0)%this.PER[c[2]]})):[]},
 mod:(a,b)=>((a%b)+b)%b,
 /* 1つの かけらが うつる ばしょと むき ぜんぶ */
 orbit({k,mir},{r,j,s,o}){if(!r)return[[0,0]];const n=4*k,p=this.PER[s],a=[];
  for(let i=0;i<k;i++){a.push([this.mod(j+4*i,n),o]);if(mir)a.push([this.mod(-j+4*i,n),this.mod(-o,p)])}return a},
 /* 1まわりを 480に わけて ならべた リスト（kが ちがっても くらべられる） */
 full(st){const S=new Set();for(const q of st.items)for(const[j,o]of this.orbit(st,q))S.add([q.r,j*120/st.k,q.s,q.c,o].join());return S},
 /* ぜんたいを まわして かさなれば おなじ え */
 same(a,b){const A=this.full(a),B=[...this.full(b)].map(x=>x.split(','));if(A.size!=B.length)return false;
  for(let d=0;d<480;d++)if(B.every(([r,j,s,c,o])=>A.has([r,+r?(+j+d)%480:0,s,c,o].join())))return true;return false},
 /* ゆびで おしやすいように、うちがわの こまかい ばしょは つかわない */
 slotOK:(r,j,k)=>!(j&1&&(r==1&&k>5||r==2&&k>6))};
if(typeof module!='undefined')module.exports=KALE;
