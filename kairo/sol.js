/* ヒントに つかう こたえの 1つ（たて5×よこ7）。w=どうせん B=でんち b=ぎゃくむきの でんち L=まめでんきゅう S=スイッチ s=たての スイッチ
   M=モーター m=ぎゃくむきの モーター D=LED Z=ブザー N=くぎ F=アルミはく */
const KAIRO_SOL=(()=>{const E='.......',Q='.w...w.',R=(top,bot='.wwBww.',mid=Q)=>[E,top,mid,bot,E],T='.wwLww.';
return[R(T),R(T),R(T),R(T),
 R('.wSLww.'),R('.wNLFw.'),R('.wSLSw.'),[E,T,Q,'.wBwSw.','...wSw.'],
 R('.wLLww.'),R(T,undefined,T),[T,T,T,'.wwBww.',E],R(T,undefined,'.wSLww.'),
 R(T,'.wBBww.'),R(T,'.wBwBw.'),[E,T,Q,'.wwBww.','.wwBww.'],R(T,'.wBwBw.',T),
 R('.wwMww.'),R('.wwMww.'),['.wwMww.',T,Q,'.wSBww.',E],['.wSMww.',T,Q,'.wBwBw.',E],
 R('.wwDww.','.wBBww.'),R('.wwDww.','.wBwBw.'),R('.wZSww.'),['.wwZww.','.wwDww.',Q,'.wBSBw.',E],
 R('.wSLSw.','.wwBSw.'),[T,'.wSw.w.','.wSw.w.','.wSw.w.','...wBw.'],[T,'.wSw.w.','.wSw.w.','...s.w.','...wBw.'],['wwwLwww','wSSw..w','wSww..w','...w..w','...wBww'],
 ['.wwmww.','.wwMww.',Q,'.wwBww.',E],['.wwDww.','.wwDww.',Q,'.wBwBw.',E],[T,'.wSLww.','.wSMww.',Q,'.wwBww.'],[T,'.wSMww.','.wSZww.',Q,'.wBwBw.']].map(r=>r.join(''))})();
