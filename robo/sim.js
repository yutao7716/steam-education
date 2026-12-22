/* めいれいブロックの ステージと 実行。画面とテストの両方で使う */
(function(g){
/* めいれい: f=まえへ r=みぎをむく l=ひだりをむく w=わざ rep=くりかえし(n) till=ゴールまで if=もし(c:f|r|l のみち) */
const DX=[1,0,-1,0],DY=[0,1,0,-1];
/* 地図: #=あな .=みち S=スタート G=ゴール b=でんち  d=はじめの向き(0右 1下 2左 3上)  max=つかえるブロックの数 */
const ST=[
 {t:'まっすぐ すすもう',h:'「まえへ」を ならべて、ロボットを はたまで うごかそう。',l:'めいれいは、ならべた じゅんばんに うごくよ。',p:'f',max:6,d:0,m:['S..G']},
 {t:'まがりかど',h:'「みぎ」の ブロックは、そのばで むきを かえるだけだよ。',l:'まがる、すすむ。1つずつ わけて かんがえるのが コツだね。',p:'fr',max:8,d:0,m:['S..#','##.#','##G#']},
 {t:'くねくね みち',h:'ロボットの きもちに なって、みぎと ひだりを かんがえよう。',l:'みぎと ひだりは、ロボットから みた むきで きまるんだ。',p:'frl',max:9,d:0,m:['S.##','#..G']},
 {t:'うしろの でんち',h:'でんちを ひろってから、はたへ いこう。うしろを むくには？',l:'2かい まがると、うしろむき。もっている めいれいの くみあわせで できたね。',p:'frl',max:12,d:0,m:['b.SG']},
 {t:'くりかえし',h:'つかえる ブロックは 2こだけ！「くりかえし」の なかに いれよう。',l:'おなじ ことは、くりかえしで みじかく かけるよ。',p:['f','rep'],max:2,d:0,m:['S......G']},
 {t:'かいだん',h:'おなじ うごきが なんかい あるかな？ 1だんぶんを みつけよう。',l:'「1だんぶん」を みつける。これを パターンと いうよ。',p:['f','r','l','rep'],max:5,d:0,m:['S.##','#..#','##..','###G']},
 {t:'ぐるっと 1しゅう',h:'でんちを 4つ ぜんぶ ひろおう。くりかえしの なかに、くりかえし！',l:'くりかえしの なかにも くりかえしを いれられるんだね。',p:['f','r','rep'],max:4,d:0,m:['S..b','b##.','.##.','b..b']},
 {t:'おおきな かいだん',h:'よこに ながい かいだん。どこを くりかえす？',l:'よく みて、おなじ ところを さがす。プログラマーの めだね。',p:['f','r','l','rep'],max:7,d:0,m:['S..####','##...##','####...','######G']},
 {t:'ゴールまで ずっと',h:'なんだん あるか かぞえなくても だいじょうぶ。「ゴールまで」を つかおう。',l:'かずが わからなくても、「どこまで」が わかれば うごかせるよ。',p:['f','r','l','till'],max:5,d:0,m:['S.###','#..##','##..#','###..','####G']},
 {t:'もし みちが なかったら',h:'まえに みちが あれば すすむ。なければ まがる。',l:'「もし」が あると、ロボットが じぶんで えらべるようになるよ。',p:['f','r','till','if'],max:4,d:0,m:['S.....','#####.','...G#.','.####.','......']},
 {t:'みぎかな ひだりかな',h:'「もし」の「まえ」を タッチすると、みぎや ひだりに かわるよ。',l:'まわりを しらべて うごく。おそうじロボットも にた しくみだよ。',p:['f','r','l','till','if'],max:7,d:0,m:['S..###','##.###','##...#','####.#','##G..#']},
 {t:'まよいみち',h:'いきどまりが あるよ。いつも「ひだりの かべ」に そって すすむと…？',l:'かべに そって すすむと、めいろを ぬけられる。ゆうめいな わざだよ。',p:['f','r','l','till','if'],max:8,d:0,m:['S....#','#.##.#','#.#...','#.#.##','#.#..G']},
 {t:'わざを つくろう',h:'1だん おりる うごきを「わざ」に いれて、なんども つかおう。',l:'うごきに なまえを つけて まとめる。これを かんすう と いうよ。',p:['f','r','l','w'],max:10,d:0,m:['S.#####','#....##','####...','######G']},
 {t:'でんちを ひろう わざ',h:'「わざ」で、うえの でんちを とって もどってこよう。',l:'わざと くりかえしを くみあわせると、とても みじかく なるね。',p:['f','r','l','rep','w'],max:14,d:0,m:['#b#b#b#','#.#.#.#','S.....G']},
 {t:'あちこちの でんち',h:'でんちの ばしょが バラバラ。「もし ひだりに みちが あれば」わざを つかおう。',l:'「もし」と「わざ」で、どこに あっても ひろえる ロボットに なった！',p:['f','r','l','till','if','w'],max:14,d:0,m:['#b##b#b#','#.##.#.#','S......G']},
 {t:'そつぎょう もんだい',h:'まがって、ひろって、ゴールまで。いままでの わざを ぜんぶ つかおう！',l:'おめでとう！ きみは もう りっぱな ロボット はかせだよ。',p:['f','r','l','rep','till','if','w'],max:14,d:0,m:['###b####','S......#','######.b','#G####.#','#......#','####b###']},
 {t:'じゆうに つくる',h:'マスを タッチすると、みち → でんち → あな と かわるよ。じぶんの めいろを つくろう。',l:'じぶんの めいろを クリア！ かぞくにも といてもらおう。',p:['f','r','l','rep','till','if','w'],max:60,d:0,free:1,m:['S...####','###.####','###..b##','####.###','####...G','########']}];
function world(st,map){const m=(map||st.m).map(r=>[...r]);let s;const bat=new Set();m.forEach((r,y)=>r.forEach((c,x)=>{if(c=='S')s={x,y};if(c=='b')bat.add(x+','+y)}));return{m,x:s.x,y:s.y,d:st.d,bat,hasG:m.some(r=>r.includes('G'))}}
const open=(w,x,y)=>!!w.m[y]&&w.m[y][x]!==undefined&&w.m[y][x]!='#';
const look=(w,c)=>{const d=(w.d+({f:0,r:1,l:3})[c])%4;return open(w,w.x+DX[d],w.y+DY[d])};
const atGoal=w=>w.m[w.y][w.x]=='G';
const won=w=>!w.bat.size&&(!w.hasG||atGoal(w));
const count=L=>L.reduce((n,q)=>n+1+(q.b?count(q.b):0)+(q.e?count(q.e):0),0);
/* 1めいれいごとに 止まる ジェネレーター。ev: move turn hole look end */
function*run(w,P){let guard=0;
 function*list(L,inW){for(const q of L){if(++guard>1500){yield{ev:'long',id:q.id};return true}
  if(q.k=='f'){const x=w.x+DX[w.d],y=w.y+DY[w.d];if(!open(w,x,y)){yield{ev:'hole',id:q.id};return true}w.x=x;w.y=y;const got=w.bat.delete(x+','+y);yield{ev:'move',id:q.id,got};if(won(w))return true}
  else if(q.k=='r'||q.k=='l'){w.d=(w.d+(q.k=='r'?1:3))%4;yield{ev:'turn',id:q.id,t:q.k=='r'?1:-1}}
  else if(q.k=='rep'){for(let i=0;i<q.n;i++){yield{ev:'look',id:q.id};if(yield*list(q.b,inW))return true}}
  else if(q.k=='till'){while(!atGoal(w)){if(++guard>1500||!q.b.length){yield{ev:'long',id:q.id};return true}yield{ev:'look',id:q.id};if(yield*list(q.b,inW))return true}}
  else if(q.k=='if'){const y=look(w,q.c);yield{ev:'look',id:q.id,yes:y};if(yield*list(y?q.b:q.e,inW))return true}
  else if(q.k=='w'&&!inW){yield{ev:'look',id:q.id};if(yield*list(P.waza,true))return true}}
  return false}
 yield*list(P.main,false)}
const api={ST,world,run,won,count,open,atGoal,DX,DY};
if(typeof module!='undefined')module.exports=api;else g.Robo=api;
})(typeof window=='undefined'?globalThis:window);
