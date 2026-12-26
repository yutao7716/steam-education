/* はんこ 1つから、ひろい もようを つくる けいさん。
   はんこは {N:1ぺんの マス, rule:ならべかた, cells:[...]}。マスは「かたち・いろ・むき」の 3もじ、なにも ないと ''。
   むきは 0:左上 1:右上 2:右下 3:左下 の かど */
const MOYO={PER:{s:1,c:1,t:4,q:4,l:2,w:2},
 cell(s){return!s||s=='-'?'':s[0]+s[1]+((+s[2]||0)%this.PER[s[0]])},
 parse(s){return s.split(/[ /]+/).map(c=>this.cell(c))},
 at({N,rule,cells},X,Y){const m=(a,b)=>((a%b)+b)%b,ty=Math.floor(Y/N);if(rule=='b'&&ty&1)X-=N>>1;
  const tx=Math.floor(X/N),ox=tx&1,oy=ty&1;let x=m(X,N),y=m(Y,N),f=o=>o,q=0;
  if(rule=='m'||rule=='M'){const v=rule=='M'&&oy;if(ox)x=N-1-x;if(v)y=N-1-y;f=o=>{if(ox)o^=1;return v?3-o:o}}
  if(rule=='h')q=ox^oy?2:0;if(rule=='r')q=oy?ox?2:3:ox?1:0;
  for(let i=0;i<q;i++)[x,y]=[y,N-1-x];
  const c=cells[y*N+x];return c?c[0]+c[1]+(f(+c[2])+q)%this.PER[c[0]]:''},
 /* ずらして かさなれば おなじ もよう */
 same(a,b){const g=(p,q)=>q?g(q,p%q):p,P=2*a.N*b.N/g(a.N,b.N),A=[],B=[];
  for(let y=0;y<P;y++)for(let x=0;x<P;x++){A.push(this.at(a,x,y));B.push(this.at(b,x,y))}
  for(let dy=0;dy<P;dy++)for(let dx=0;dx<P;dx++){let ok=true;for(let i=0;ok&&i<P*P;i++)ok=A[i]==B[(((i/P|0)+dy)%P)*P+(i%P+dx)%P];if(ok)return true}return false}};
if(typeof module!='undefined')module.exports=MOYO;
