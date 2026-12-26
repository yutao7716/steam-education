/* みぢかな もの の 絵（-40〜40 の わく）。うくしずむ じっけん と じしゃく で つかう。
   n:なまえ  d:おなじ 大きさの 水を 10と した おもさ（10より かるいと うく）  fe:てつで できている（じしゃくに つく） */
const MONO=(()=>{
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,F=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const leaf=F('M2 -26Q6 -44 24 -42Q22 -26 2 -26z','#1f9e6e');
const coin=(c,e,t)=>C(0,0,34,e)+C(0,0,28,c)+`<text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="${e}">${t}</text>`;
const can=(c,t)=>`<rect x="-24" y="-36" width="48" height="72" rx="8" fill="${c}"/><ellipse cy="-33" rx="22" ry="6" fill="#d9e3ea"/><rect x="-24" y="-12" width="48" height="26" fill="#fff"/><text y="7" text-anchor="middle" font-size="14" font-weight="800" fill="#22304a">${t}</text>`;
return{
 ringo:{n:'りんご',d:8,a:F('M0 -24C-14 -36 -36 -26 -35 0C-34 24 -16 38 0 32C16 38 34 24 35 0C36 -26 14 -36 0 -24z','#e2382b')+L('M0 -24Q-2 -34 4 -40','#7a4a1a',5)+leaf},
 ishi:{n:'いし',d:26,a:F('M-36 14Q-34 -18 -8 -28Q22 -32 34 -4Q40 26 14 30H-20Q-36 30 -36 14z','#7d8894')+L('M-18 -8Q-8 -18 6 -17','#aeb8c2',5)},
 ha:{n:'はっぱ',d:5,a:F('M-34 26Q-36 -26 34 -32Q34 34 -34 26z','#2fa866')+L('M-34 28L18 -18M-12 8V-12M2 -4H20','#bff0cf',4)},
 kyuri:{n:'きゅうり',d:9.5,a:`<g transform="rotate(-30)"><rect x="-38" y="-13" width="76" height="26" rx="13" fill="#2c8f3e"/>${L('M-24 -4H-14M-2 -5H8M18 -4H26M-14 6H-4M10 6H20','#8fd16a',4)}</g>`},
 ninjin:{n:'にんじん',d:10.4,a:F('M-24 -18Q0 -34 22 -14Q18 10 -4 38Q-22 14 -24 -18z','#f5862b')+L('M-14 -4H0M2 8H10M-8 16H0','#c95f10',4)+L('M0 -24V-40M-4 -24L-14 -38M4 -24L14 -38','#2c8f3e',6)},
 kori:{n:'こおり',d:9.2,a:`<rect x="-30" y="-30" width="60" height="60" rx="12" fill="#bfe9fb" stroke="#6fbfe0" stroke-width="4"/>`+L('M-16 -14V6M-16 -16H-4','#fff',6)},
 suika:{n:'すいか',d:9.5,a:C(0,0,38,'#2c8f3e')+L('M-20 -30Q-34 0 -20 30M0 -36V36M20 -30Q34 0 20 30','#12502a',7)},
 budo:{n:'ぶどう',d:10.6,a:[[-18,-10],[0,-12],[18,-10],[-10,6],[10,6],[0,22]].map(p=>C(...p,12,'#7b3fb0')+C(p[0]-4,p[1]-4,3,'#d9b8f5')).join('')+L('M0 -22V-38','#7a4a1a',5)},
 kabocha:{n:'かぼちゃ',d:8,a:`<ellipse cy="6" rx="38" ry="28" fill="#2f7d4a"/>`+L('M-18 -18Q-28 6 -18 30M0 -20V32M18 -18Q28 6 18 30','#8fd16a',4)+F('M-6 -20L-3 -36H8L6 -20z','#b99757')},
 jaga:{n:'じゃがいも',d:11.2,a:F('M-34 6Q-36 -22 -6 -26Q30 -30 36 0Q36 28 4 28Q-28 30 -34 6z','#c99a55')+C(-12,-6,3,'#7d5a26')+C(12,-12,3,'#7d5a26')+C(16,10,3,'#7d5a26')+C(-8,14,3,'#7d5a26')},
 tamanegi:{n:'たまねぎ',d:9.5,a:F('M0 -38Q2 -22 22 -14Q42 8 18 28Q0 36 -18 28Q-42 8 -22 -14Q-2 -22 0 -38z','#d98b3a')+L('M0 -26Q-22 0 -8 28M0 -26Q22 0 8 28','#f6c98a',4)},
 banana:{n:'バナナ',d:9.4,a:F('M-34 -22Q-24 18 18 18Q32 18 38 8Q40 34 6 36Q-40 36 -40 -16z','#ffd23f')+L('M-37 -18L-34 -30','#7a5a1a',7)},
 tamago:{n:'たまご',d:10.8,a:`<path d="M0 -36C20 -36 30 -4 30 10C30 28 16 36 0 36C-16 36 -30 28 -30 10C-30 -4 -20 -36 0 -36z" fill="#fff1dc" stroke="#d9b98a" stroke-width="3"/>`},
 biidama:{n:'ビーだま',d:25,a:C(0,0,26,'#4d9de0')+L('M-14 10Q0 -16 16 -4','#fff',6)+C(-8,-12,5,'#e4f4ff')},
 ichien:{n:'1円玉',d:27,a:coin('#eef2f5','#8b979b','1')},
 enpitsu:{n:'えんぴつ',d:6,a:`<g transform="rotate(-40)"><rect x="-36" y="-9" width="54" height="18" fill="#1f9e6e"/><path d="M18 -9L38 0L18 9z" fill="#f3d7a5"/><path d="M31 -3L38 0L31 3z" fill="#22304a"/></g>`},
 kesigomu:{n:'けしゴム',d:14,a:`<g transform="rotate(-18)"><rect x="-36" y="-18" width="72" height="36" rx="7" fill="#fff" stroke="#b8c2cc" stroke-width="3"/><rect x="-10" y="-19" width="46" height="38" rx="4" fill="#2b6fd6"/></g>`},
 rosoku:{n:'ろうそく',d:9,a:`<rect x="-14" y="-16" width="28" height="52" rx="5" fill="#ff9db0"/>`+L('M0 -16V-24','#22304a',4)+F('M0 -40Q12 -26 0 -21Q-12 -26 0 -40z','#ffb02e')},
 maruta:{n:'大きな まるた',d:6,a:`<rect x="-34" y="-20" width="62" height="40" rx="8" fill="#9a5f2b"/><ellipse cx="28" rx="12" ry="20" fill="#f0cf98"/><ellipse cx="28" rx="6" ry="11" fill="none" stroke="#9a5f2b" stroke-width="3"/>`+L('M-26 -8H4M-20 8H8','#6f3f16',4)},
 karuishi:{n:'かるいし',d:6,a:F('M-34 12Q-36 -20 -4 -26Q34 -26 36 4Q34 28 4 28Q-30 30 -34 12z','#cfc8bd')+[[-16,-4],[2,-12],[18,0],[-4,10],[14,16],[-20,12]].map(p=>C(...p,5,'#8f877a')).join('')},
 kugi:{n:'てつの くぎ',d:79,fe:1,a:`<g transform="rotate(35)">${L('M0 -28V22','#7f8b99',9)}${L('M-12 -32H12','#5d6875',9)}${F('M-5 22H5L0 38z','#7f8b99')}</g>`},
 clip:{n:'クリップ',d:78,fe:1,a:L('M-10 16V-18A12 12 0 0 1 14 -18V22A17 17 0 0 1 -20 22V-10','#7f8b99',6)},
 suchiru:{n:'スチールかん',d:3,fe:1,a:can('#e2382b','スチール')},
 arumi:{n:'アルミかん',d:2,a:can('#2b8fd6','アルミ')},
 juen:{n:'10円玉',d:89,a:coin('#c97b45','#80451c','10')},
 hyakuen:{n:'100円玉',d:89,a:coin('#dfe6ea','#7f8b99','100').replace('28" font','19" font').replace('y="10"','y="7"')},
 hasami:{n:'はさみの は',d:78,fe:1,a:F('M-3 6L-20 -36Q-4 -30 5 2zM3 6L20 -36Q4 -30 -5 2z','#a9b6c2')+`<circle cx="-14" cy="22" r="11" fill="none" stroke="#e2382b" stroke-width="8"/><circle cx="14" cy="22" r="11" fill="none" stroke="#e2382b" stroke-width="8"/>`+C(0,2,3,'#22304a')},
 pan:{n:'てつの フライパン',d:79,fe:1,a:C(-10,6,28,'#3b4654')+C(-10,6,20,'#5d6b7c')+L('M10 -14L34 -36','#3b4654',11)},
 satetsu:{n:'さてつ',d:50,fe:1,a:F('M-38 28Q-20 -4 0 -20Q20 -4 38 28z','#3a3f4a')+C(-8,10,3,'#8f9aa8')+C(8,2,3,'#8f9aa8')+C(16,18,3,'#8f9aa8')+C(-20,20,3,'#8f9aa8')},
 hochikisu:{n:'ホチキスの はり',d:78,fe:1,a:L('M-28 20V-14H28V20','#7f8b99',8)},
 yubiwa:{n:'金の ゆびわ',d:190,a:`<circle cy="8" r="23" fill="none" stroke="#e8b21e" stroke-width="9"/>`+F('M-12 -26L-6 -38H6L12 -26L0 -12z','#8fe0f5')},
 dosen:{n:'どうの はりがね',d:89,a:L('M-34 18C-34 -30 -10 -30 -10 6S14 34 14 -4S34 -26 34 14','#c96b2c',7)},
 foiru:{n:'アルミホイル',d:27,a:F('M-34 -24L-10 -30L8 -24L34 -30L30 26L6 30L-14 24L-34 30z','#cdd6dd')+L('M-22 -14L-6 0L-18 14M10 -14L2 4L18 16','#fff',4)},
 kami:{n:'かみ',d:8,a:`<path d="M-26 -34H12L28 -18V34H-26z" fill="#fff" stroke="#b8c2cc" stroke-width="3"/>`+L('M-14 -10H14M-14 4H14M-14 18H6','#b8c2cc',4)}
}})();
