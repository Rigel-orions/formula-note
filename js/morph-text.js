/* morph-text.js - Korean syllables come apart into consonant and vowel and reassemble, the way the atoms do. */
(function(){
  'use strict';
  var FN=window.FN=window.FN||{};
  var CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function parts(ch){
    var c=ch.charCodeAt(0)-0xAC00;
    if(c<0||c>11171)return null;
    var i=Math.floor(c/588),k=c%28,base=c-k;
    var out=[CHO[i],String.fromCharCode(0xAC00+base)];
    if(k)out.push(ch);
    return out; /* consonant, open syllable, full syllable */
  }
  FN.jamo=parts;
  function part(ch,q){ /* q 0..1: how much of the syllable stands */
    if(ch===undefined||ch==='')return '';
    if(ch===' ')return ' ';
    var p=parts(ch);
    if(!p)return q>.5?ch:'';
    var n=Math.round(q*p.length);
    return n<=0?'':p[Math.min(n,p.length)-1];
  }
  FN.morphText=function(a,b,t){
    if(t<=0||a===b)return a;if(t>=1)return b;
    var A=Array.from(a),B=Array.from(b),n=Math.max(A.length,B.length),s='',i,u;
    for(i=0;i<n;i++){
      if(A[i]===B[i]){s+=A[i];continue;}
      u=t*1.5-(n>1?i/(n-1):0)*.5;u=u<0?0:u>1?1:u;
      s+=u<.5?part(A[i],1-u*2):part(B[i],u*2-1);
    }
    return s||'\u00a0';
  };
  /* years count through; anything else swaps by syllable */
  FN.morphWhen=function(a,b,t){
    var x=/^(\d{4})(.*)$/.exec(a||''),y=/^(\d{4})(.*)$/.exec(b||'');
    if(t<=0)return a||'';if(t>=1)return b||'';
    if(x&&y)return Math.round(+x[1]+(y[1]-x[1])*t)+(t<.5?x[2]:y[2]);
    return FN.morphText(a||'',b||'',t).replace('\u00a0','');
  };
})();
