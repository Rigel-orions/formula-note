/* advise.js - turns the numbers of engine.js into what the page says: suspects grouped by what can be told apart,
   families that were tolerated, the next most useful question, products to try instead, and why something did nothing. */
(function(root){
  'use strict';
  var E=root.FNDX||(typeof require!=='undefined'&&require('./engine.js')),M=root.FNMODEL||(typeof require!=='undefined'&&require('./model.js')),DB=null,cfg=M.cfg,CH=E.CH,idf=null;
  function load(d){DB=d;M.load(d);var n=d.prod.length,c=[];d.prod.forEach(function(p,i){p.key=i;p.l.forEach(function(k){c[k]=(c[k]||0)+1;});});idf=d.ing.map(function(_,k){return Math.log(1+n/((c[k]||0)+1));});}

  /* one answer on the page -> one line of evidence. a = {p,out:{R,B,D,G},none,weeks,t,again,mix} */
  function line(a){
    var bad=CH.some(function(c){return a.out&&a.out[c];}),w={},short=a.weeks==='days';
    CH.forEach(function(c){var on=a.out&&a.out[c];w[c]=on?1:bad?.6:a.none?.8:1;if(!on&&c==='B')w[c]*=short?.3:.85;if(!on&&short&&c!=='B')w[c]*=.8;});
    return {p:a.p,out:a.out||{},w:w,t:a.t,again:a.again,mix:a.mix,none:a.none,weeks:a.weeks};
  }
  function solve(A,ask){cfg.ask=ask||{};var H=A.map(line);return {H:H,res:E.run(H,cfg)};}
  function has(p,c,u){return cfg.units(p,c).some(function(x){return x[0]===u;});}

  /* probability that at least one of these is a cause (they compete to explain the same reaction, so this is not a plain sum) */
  function any(res,c,us){var S={},s=0;us.forEach(function(u){S[u]=1;});res.z.forEach(function(r){var t=0,g=0;r.ch[c].sets.forEach(function(x){t+=x[0];if(x[1].some(function(u){return S[u];}))g+=x[0];});s+=r.w*(t?g/t:0);});return s;}

  /* suspects for one kind of reaction. Those found in exactly the same products cannot be told apart yet, so they stand together. */
  function suspects(S,c,max){
    var H=S.H,L=S.res.ch[c].list,G={},o=[];
    L.forEach(function(x){
      var bad=0,ok=0,sig=H.map(function(h){var y=has(h.p,c,x.u);if(y)h.out[c]?bad++:ok++;return y?1:0;}).join('');
      var g=G[sig]||(G[sig]={sig:sig,u:[],bad:bad,ok:ok,top:0});g.u.push(x);g.top=Math.max(g.top,x.p);
    });
    for(var k in G){var g=G[k],T=g.u.filter(function(x){return x.p>=g.top*.34;}).slice(0,6),lead=T.filter(function(x){return x.p>=g.top*.6;});g.lead=lead;g.more=g.u.length-lead.length;g.p=any(S.res,c,g.u.map(function(x){return x.u;}));g.pl=any(S.res,c,lead.map(function(x){return x.u;}));g.nb=H.filter(function(h){return h.out[c];}).length;g.no=H.filter(function(h){return !h.out[c];}).length;o.push(g);}
    return o.sort(function(a,b){return b.pl-a.pl;}).slice(0,max||4);
  }
  /* families this person has used without that reaction, and the chance of trouble fell well below everyone's */
  function calm(S,max){
    var o=[],F=M.FAM;
    Object.keys(F.R).forEach(function(f){var c='R',n=0;S.H.forEach(function(h){if(!h.out.R&&has(h.p,c,f))n++;});if(!n||S.H.some(function(h){return h.out.R&&has(h.p,c,f);}))return;
      var p=S.res.ch[c].p[f],q=F.R[f][1];if(p!=null&&p<q*.72&&q>=.012)o.push({u:f,n:n,p:p,prior:q});});
    return o.sort(function(a,b){return b.prior*b.n-a.prior*a.n;}).slice(0,max||4);
  }

  function badness(S,p){var r={};CH.forEach(function(c){r[c]=E.risk(S.res,cfg,p,c);});r.all=1-(1-r.R)*(1-.9*r.B)*(1-.45*r.D)*(1-.35*r.G);return r;}
  function sim(p,q){var a={},s=0,t=0;p.l.forEach(function(k){a[k]=1;t+=idf[k]||6;});q.l.forEach(function(k){if(a[k])s+=idf[k]||6;else t+=idf[k]||6;});return s/t;}

  /* the product people know whose answer would settle most */
  function next(S,used,n,cats){
    var bad=CH.filter(function(c){return S.res.ch[c].any;});if(!bad.length)bad=['R','B'];
    var P=DB.prod.filter(function(p){return !used[p.key]&&(!cats||cats[p.c]);}).sort(function(a,b){return b.pop-a.pop;}).slice(0,70),br={};
    return P.map(function(p){return {p:p,g:E.gain(S.res,cfg,p,bad)*Math.pow(p.pop,.5)};}).sort(function(a,b){return b.g-a.g;}).filter(function(x){if(br[x.p.b])return false;return br[x.p.b]=1;}).slice(0,n||3);
  }

  /* products of one kind with the lowest expected trouble that still do the same job */
  /* Korea's list of ingredients that may not go into a cosmetic holds azelaic acid
     (1,7-heptanedicarboxylic acid), so a product carrying it is not something a reader here can buy
     as skincare, even though the overseas ingredient list these came from shows it. */
  var BANNED=['아젤라익애씨드'],bkeys=null;
  function krBan(p){
    if(!bkeys){bkeys={};for(var k in DB.ing)if(BANNED.indexOf(DB.ing[k].n)>=0)bkeys[k]=1;}
    return p.l.some(function(k){return bkeys[k];});
  }
  function swap(S,cat,used,aim,n){
    var good=S.H.filter(function(h){return !CH.some(function(c){return h.out[c];})&&!h.none;}).map(function(h){return h.p;}),all=DB.prod.filter(function(p){return p.c===cat&&!used[p.key];}),L=all.filter(function(p){return !krBan(p);}),cut=all.length-L.length,sum=0;
    var R=L.map(function(p){var r=badness(S,p);sum+=r.all;var a=aim&&aim.length?aim.filter(function(x){return p.aim.indexOf(x)>=0;}).length/aim.length:.5,s=0;good.forEach(function(g){s=Math.max(s,sim(g,p));});return {p:p,r:r,aim:a,sim:s};});
    var avg=R.length?sum/R.length:0;R.forEach(function(x){x.score=-x.r.all*(1/Math.max(avg,.05))+.55*x.aim+.7*x.sim+.30*x.p.pop+(x.p.kr?.12:0);});
    var br={};R=R.sort(function(a,b){return b.score-a.score;}).filter(function(x){br[x.p.b]=(br[x.p.b]||0)+1;return br[x.p.b]===1;});
    return {avg:avg,n:L.length,cut:cut,list:R.slice(0,n||4)};
  }
  root.FNADV={load:load,solve:solve,suspects:suspects,calm:calm,next:next,swap:swap,badness:badness,sim:sim,has:has,line:line,krBan:krBan};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.FNADV;
})(typeof window!=='undefined'?window:globalThis);
